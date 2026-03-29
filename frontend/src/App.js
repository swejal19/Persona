import React, { useEffect, useRef, useCallback } from 'react';
import { ChatProvider, useChat } from './context/ChatContext';
import Avatar from './components/Avatar';
import { sendMessage } from './utils/api';
import { speak, stopSpeaking } from './utils/speech';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import './App.css';

// ── constants ──────────────────────────────────────────────────
const MODES = [
  { id: 'friendly',     emoji: '😊', label: 'Friendly' },
  { id: 'professional', emoji: '💼', label: 'Professional' },
  { id: 'genz',        emoji: '🔥', label: 'Gen-Z' },
];

const ACCENT = {
  friendly:     '#7C3AED',
  professional: '#2563EB',
  genz:         '#DB2777',
};

const WELCOME = {
  friendly:     "Hey there! 😊 I'm Aria, your friendly AI companion. What can I help you with today?",
  professional: "Good day. I'm Aria, your professional AI mentor. How may I assist you today?",
  genz:         "Heyyy bestie! 👋🔥 I'm Aria and I'm literally here for you rn. What's good?",
};

const SENTIMENT_BADGE = {
  positive: { label: '😊 Positive', bg: 'rgba(16,185,129,0.15)', color: '#10B981' },
  negative: { label: '😟 Concerned', bg: 'rgba(239,68,68,0.15)', color: '#EF4444' },
  neutral:  { label: '😐 Neutral',  bg: 'rgba(107,114,128,0.15)', color: '#9CA3AF' },
};

function fmt(iso) {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// ── MessageBubble ───────────────────────────────────────────────
function Bubble({ msg }) {
  const [open, setOpen] = React.useState(false);
  const isUser = msg.role === 'user';
  return (
    <div className={`msg-row ${isUser ? 'user' : 'assistant'}`}>
      <div className="msg-who">{isUser ? 'You' : 'Aria'}</div>
      <div
        className={`msg-bubble ${isUser ? 'user' : 'assistant'}`}
        onClick={() => setOpen(v => !v)}
      >
        {msg.content}
      </div>
      {open && (
        <div className="msg-meta">
          <span className="msg-time">🕐 {fmt(msg.timestamp)}</span>
          {msg.sentiment && !isUser && (
            <span className="msg-badge" style={{
              background: SENTIMENT_BADGE[msg.sentiment]?.bg,
              color: SENTIMENT_BADGE[msg.sentiment]?.color
            }}>
              {SENTIMENT_BADGE[msg.sentiment]?.label}
            </span>
          )}
          {msg.responseTime && <span className="msg-time">⚡ {msg.responseTime}ms</span>}
        </div>
      )}
    </div>
  );
}

// ── Main inner app ───────────────────────────────────────────────
function AppInner() {
  const {
    messages, personality, isLoading, isAvatarTalking, sentiment,
    addMessage, setLoading, setAvatarTalking, setPersonality, setError, clearError, setSentiment
  } = useChat();

  const bottomRef  = useRef(null);
  const welcomed   = useRef(false);
  const textareaRef = useRef(null);
  const [input, setInput] = React.useState('');

  const accent = ACCENT[personality] || '#7C3AED';

  // inject CSS variable for accent colour everywhere
  useEffect(() => {
    document.documentElement.style.setProperty('--accent', accent);
    document.documentElement.style.setProperty(
      '--blob1', `color-mix(in srgb, ${accent} 22%, transparent)`
    );
    document.documentElement.style.setProperty(
      '--blob2', `color-mix(in srgb, ${accent} 12%, transparent)`
    );
  }, [accent]);

  // auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // welcome once
  useEffect(() => {
    if (!welcomed.current) {
      welcomed.current = true;
      addMessage('assistant', WELCOME[personality], { personality });
    }
  }, []); // eslint-disable-line

  // auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height =
        Math.min(textareaRef.current.scrollHeight, 120) + 'px';
    }
  }, [input]);

  // ── send message ──
  const handleSend = useCallback(async (text) => {
    const msg = (text || input).trim();
    if (!msg || isLoading) return;
    setInput('');
    clearError();
    addMessage('user', msg);
    setLoading(true);

    const history = messages.slice(-10).map(m => ({ role: m.role, content: m.content }));

    try {
      const data = await sendMessage(msg, history, personality);
      addMessage('assistant', data.response, {
        personality: data.personality,
        sentiment:   data.sentiment,
        responseTime: data.responseTime,
      });
      setSentiment(data.sentiment || 'neutral');

      // ── TTS: speak the response ──
      stopSpeaking();
      speak(
        data.response,
        () => setAvatarTalking(true),
        () => setAvatarTalking(false),
      );
    } catch (err) {
      const msg2 = err.message || 'Something went wrong. Please try again.';
      setError(msg2);
      addMessage('assistant', `⚠️ ${msg2}`, { personality });
    } finally {
      setLoading(false);
    }
  }, [input, messages, personality, isLoading, addMessage, setLoading, setAvatarTalking, setError, clearError, setSentiment]);

  // ── speech recognition ──
  const { isListening, isSupported, startListening, stopListening } =
    useSpeechRecognition({
      onResult: (txt) => {
        setInput(txt);
        handleSend(txt);
      }
    });

  // ── personality change ──
  const changeMode = (id) => {
    if (id === personality) return;
    stopSpeaking();
    setAvatarTalking(false);
    setPersonality(id);
    addMessage('assistant', WELCOME[id], { personality: id });
  };

  // ── keyboard send ──
  const onKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const msgCount = messages.filter(m => m.role === 'user').length;
  const vibeIcon = sentiment === 'positive' ? '😊' : sentiment === 'negative' ? '🤔' : '😐';

  return (
    <div className="app-root">
      {/* ── LEFT SIDEBAR ── */}
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-dot" />
          ARIA
        </div>

        <Avatar isTalking={isAvatarTalking} personality={personality} sentiment={sentiment} />

        <div>
          <div className="avatar-name">Aria</div>
          <div className="avatar-sub">
            {personality === 'friendly'     && 'Friendly AI Companion'}
            {personality === 'professional' && 'Professional AI Mentor'}
            {personality === 'genz'         && 'Your AI Bestie 🔥'}
          </div>
        </div>

        <div className="stats-row">
          <div className="stat-box">
            <span className="stat-val">{msgCount}</span>
            <span className="stat-key">Msgs</span>
          </div>
          <div className="stat-box">
            <span className="stat-val" style={{ fontSize: 13 }}>{personality}</span>
            <span className="stat-key">Mode</span>
          </div>
          <div className="stat-box">
            <span className="stat-val">{vibeIcon}</span>
            <span className="stat-key">Vibe</span>
          </div>
        </div>

        <div className="sidebar-hint">💡 Click any message to see details</div>
      </aside>

      {/* ── RIGHT CHAT PANEL ── */}
      <div className="chat-panel">

        {/* mode bar */}
        <div className="mode-bar">
          <span className="mode-label">Mode:</span>
          {MODES.map(m => (
            <button
              key={m.id}
              className={`mode-btn ${personality === m.id ? 'active' : ''}`}
              onClick={() => changeMode(m.id)}
            >
              {m.emoji} {m.label}
            </button>
          ))}
        </div>

        {/* messages */}
        <div className="messages">
          {messages.map(m => <Bubble key={m.id} msg={m} />)}

          {isLoading && (
            <div className="thinking">
              <div className="dots"><span /><span /><span /></div>
              <span className="thinking-text">Aria is thinking...</span>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* input bar */}
        <div className="input-bar">
          {isSupported && (
            <button
              className={`mic-btn ${isListening ? 'listening' : ''}`}
              onClick={isListening ? stopListening : startListening}
              disabled={isLoading}
              title={isListening ? 'Stop' : 'Voice input'}
            >
              {isListening ? '⏹' : '🎤'}
            </button>
          )}

          <div className="input-wrap">
            <textarea
              ref={textareaRef}
              className="chat-input"
              rows={1}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={onKey}
              placeholder={isListening ? '🎤 Listening...' : 'Type a message or use the mic...'}
              disabled={isLoading}
            />
          </div>

          <button
            className="send-btn"
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading}
            title="Send"
          >
            {isLoading ? '⏳' : '➤'}
          </button>
        </div>

      </div>
    </div>
  );
}

export default function App() {
  return (
    <ChatProvider>
      <AppInner />
    </ChatProvider>
  );
}