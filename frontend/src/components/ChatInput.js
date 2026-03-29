import React, { useState, useRef, useEffect } from 'react';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';

export default function ChatInput({ onSend, isLoading, personality }) {
  const [input, setInput] = useState('');
  const textareaRef = useRef(null);

  const { isListening, transcript, isSupported, startListening, stopListening } = useSpeechRecognition({
    onResult: (text) => {
      setInput(text);
    }
  });

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [input]);

  // Show transcript while listening
  useEffect(() => {
    if (transcript) setInput(transcript);
  }, [transcript]);

  const handleSend = () => {
    const msg = input.trim();
    if (!msg || isLoading) return;
    onSend(msg);
    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const MIC_COLORS = {
    friendly: '#7C3AED',
    professional: '#1D4ED8',
    genz: '#DB2777'
  };
  const accentColor = MIC_COLORS[personality] || '#7C3AED';

  return (
    <div style={{
      padding: '16px 20px',
      background: 'rgba(255,255,255,0.03)',
      borderTop: '1px solid rgba(255,255,255,0.08)',
      display: 'flex',
      gap: 10,
      alignItems: 'flex-end'
    }}>
      {/* Mic button */}
      {isSupported && (
        <button
          onClick={isListening ? stopListening : startListening}
          disabled={isLoading}
          title={isListening ? 'Stop recording' : 'Start voice input'}
          style={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            border: `2px solid ${isListening ? accentColor : 'rgba(255,255,255,0.2)'}`,
            background: isListening ? `${accentColor}33` : 'rgba(255,255,255,0.05)',
            color: isListening ? accentColor : 'rgba(255,255,255,0.5)',
            fontSize: 18,
            cursor: isLoading ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            transition: 'all 0.2s ease',
            animation: isListening ? 'pulse 1.5s infinite' : 'none',
            boxShadow: isListening ? `0 0 16px ${accentColor}66` : 'none'
          }}
        >
          {isListening ? '⏹' : '🎤'}
        </button>
      )}

      {/* Text input */}
      <div style={{ flex: 1, position: 'relative' }}>
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder={isListening ? '🎤 Listening...' : 'Type a message or use the mic...'}
          disabled={isLoading}
          rows={1}
          style={{
            width: '100%',
            padding: '12px 16px',
            borderRadius: 22,
            border: '1px solid rgba(255,255,255,0.15)',
            background: 'rgba(255,255,255,0.07)',
            color: '#F3F4F6',
            fontSize: 15,
            lineHeight: 1.5,
            resize: 'none',
            outline: 'none',
            fontFamily: 'inherit',
            boxSizing: 'border-box',
            transition: 'border-color 0.2s',
            backdropFilter: 'blur(8px)'
          }}
          onFocus={e => e.target.style.borderColor = accentColor}
          onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'}
        />
      </div>

      {/* Send button */}
      <button
        onClick={handleSend}
        disabled={!input.trim() || isLoading}
        style={{
          width: 44,
          height: 44,
          borderRadius: '50%',
          border: 'none',
          background: (!input.trim() || isLoading)
            ? 'rgba(255,255,255,0.1)'
            : `linear-gradient(135deg, ${accentColor}, ${accentColor}bb)`,
          color: (!input.trim() || isLoading) ? 'rgba(255,255,255,0.3)' : 'white',
          fontSize: 18,
          cursor: (!input.trim() || isLoading) ? 'not-allowed' : 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          transition: 'all 0.2s ease',
          boxShadow: (!input.trim() || isLoading) ? 'none' : `0 4px 14px ${accentColor}55`
        }}
      >
        {isLoading ? '⏳' : '➤'}
      </button>
    </div>
  );
}
