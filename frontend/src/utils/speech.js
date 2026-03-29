// ── TEXT-TO-SPEECH ─────────────────────────────────────────────────────────

export function speakText(text, onStart, onEnd) {
  if (!('speechSynthesis' in window)) {
    console.warn('TTS not supported');
    onEnd?.();
    return;
  }

  // Cancel anything playing
  window.speechSynthesis.cancel();

  const utter = new SpeechSynthesisUtterance(text);

  // Chrome bug: voices may not be loaded yet — wait for them
  const assignVoice = () => {
    const voices = window.speechSynthesis.getVoices();
    const pick = voices.find(v =>
      v.name.includes('Samantha') ||
      v.name.includes('Google US English') ||
      v.name.includes('Karen') ||
      v.name.includes('Aria') ||
      (v.lang === 'en-US' && !v.name.includes('Google'))
    ) || voices.find(v => v.lang?.startsWith('en')) || voices[0];
    if (pick) utter.voice = pick;
  };

  if (window.speechSynthesis.getVoices().length > 0) {
    assignVoice();
  } else {
    window.speechSynthesis.onvoiceschanged = assignVoice;
  }

  utter.rate   = 1.0;
  utter.pitch  = 1.05;
  utter.volume = 1.0;

  utter.onstart = () => { console.log('[TTS] started'); onStart?.(); };
  utter.onend   = () => { console.log('[TTS] ended');   onEnd?.(); };
  utter.onerror = (e) => { console.warn('[TTS] error', e.error); onEnd?.(); };

  // Small delay to avoid Chrome race condition
  setTimeout(() => {
    window.speechSynthesis.speak(utter);
  }, 120);
}

export function stopSpeaking() {
  window.speechSynthesis?.cancel();
}

// ElevenLabs premium TTS
export async function speakElevenLabs(text, onStart, onEnd) {
  const key    = process.env.REACT_APP_ELEVENLABS_API_KEY;
  const voice  = process.env.REACT_APP_ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM';
  if (!key) { speakText(text, onStart, onEnd); return; }

  try {
    onStart?.();
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'xi-api-key': key },
      body: JSON.stringify({
        text,
        model_id: 'eleven_monolingual_v1',
        voice_settings: { stability: 0.5, similarity_boost: 0.75 }
      })
    });
    if (!res.ok) throw new Error('ElevenLabs failed');
    const blob = await res.blob();
    const url  = URL.createObjectURL(blob);
    const audio = new Audio(url);
    audio.onended = () => { URL.revokeObjectURL(url); onEnd?.(); };
    audio.onerror = () => onEnd?.();
    audio.play();
  } catch (e) {
    console.warn('ElevenLabs failed, falling back to browser TTS', e);
    speakText(text, onStart, onEnd);
  }
}

// Main speak entry point
export function speak(text, onStart, onEnd) {
  if (!text) { onEnd?.(); return; }
  const provider = process.env.REACT_APP_TTS_PROVIDER || 'browser';
  if (provider === 'elevenlabs') speakElevenLabs(text, onStart, onEnd);
  else speakText(text, onStart, onEnd);
}

// ── SPEECH-TO-TEXT ─────────────────────────────────────────────────────────

export function isSpeechRecognitionSupported() {
  return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function createSpeechRecognition() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return null;
  const r = new SR();
  r.continuous      = false;
  r.interimResults  = true;
  r.lang            = 'en-US';
  r.maxAlternatives = 1;
  return r;
}