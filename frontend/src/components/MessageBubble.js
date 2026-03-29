import React, { useState } from 'react';

function formatTime(iso) {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

const SENTIMENT_BADGE = {
  positive: { label: '😊 Positive', bg: 'rgba(16,185,129,0.15)', color: '#10B981' },
  negative: { label: '😟 Concerned', bg: 'rgba(239,68,68,0.15)', color: '#EF4444' },
  neutral: { label: '😐 Neutral', bg: 'rgba(107,114,128,0.15)', color: '#9CA3AF' }
};

export default function MessageBubble({ message, isLast }) {
  const [showMeta, setShowMeta] = useState(false);
  const isUser = message.role === 'user';

  return (
    <div style={{
      display: 'flex',
      justifyContent: isUser ? 'flex-end' : 'flex-start',
      marginBottom: 16,
      animation: 'slideIn 0.3s ease-out'
    }}>
      <div style={{ maxWidth: '78%' }}>
        {/* Role label */}
        <div style={{
          fontSize: 11,
          fontWeight: 600,
          color: 'rgba(255,255,255,0.4)',
          marginBottom: 4,
          textAlign: isUser ? 'right' : 'left',
          textTransform: 'uppercase',
          letterSpacing: '0.08em'
        }}>
          {isUser ? 'You' : `Aria${message.personality ? ` · ${message.personality}` : ''}`}
        </div>

        {/* Bubble */}
        <div
          onClick={() => setShowMeta(!showMeta)}
          style={{
            padding: '12px 16px',
            borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
            background: isUser
              ? 'linear-gradient(135deg, #7C3AED, #5B21B6)'
              : 'rgba(255,255,255,0.08)',
            border: isUser ? 'none' : '1px solid rgba(255,255,255,0.1)',
            color: '#F3F4F6',
            fontSize: 15,
            lineHeight: 1.6,
            cursor: 'pointer',
            backdropFilter: 'blur(10px)',
            transition: 'all 0.2s ease',
            boxShadow: isUser
              ? '0 4px 20px rgba(124,58,237,0.3)'
              : '0 2px 10px rgba(0,0,0,0.2)'
          }}
        >
          {message.content}
        </div>

        {/* Meta info on click */}
        {showMeta && (
          <div style={{
            marginTop: 6,
            padding: '6px 12px',
            background: 'rgba(255,255,255,0.05)',
            borderRadius: 8,
            fontSize: 11,
            color: 'rgba(255,255,255,0.5)',
            display: 'flex',
            gap: 10,
            alignItems: 'center',
            flexWrap: 'wrap'
          }}>
            <span>🕐 {formatTime(message.timestamp)}</span>
            {message.sentiment && !isUser && (
              <span style={{
                padding: '2px 8px',
                borderRadius: 20,
                background: SENTIMENT_BADGE[message.sentiment]?.bg,
                color: SENTIMENT_BADGE[message.sentiment]?.color,
                fontWeight: 600
              }}>
                {SENTIMENT_BADGE[message.sentiment]?.label}
              </span>
            )}
            {message.responseTime && (
              <span>⚡ {message.responseTime}ms</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
