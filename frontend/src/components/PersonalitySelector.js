import React from 'react';

const PERSONALITIES = [
  { id: 'friendly', label: 'Friendly', emoji: '😊', desc: 'Warm & supportive' },
  { id: 'professional', label: 'Professional', emoji: '💼', desc: 'Expert & precise' },
  { id: 'genz', label: 'Gen-Z', emoji: '🔥', desc: 'Trendy & fun' }
];

const MODE_COLORS = {
  friendly: '#7C3AED',
  professional: '#1D4ED8',
  genz: '#DB2777'
};

export default function PersonalitySelector({ current, onChange }) {
  return (
    <div style={{
      display: 'flex',
      gap: 10,
      padding: '12px 20px',
      background: 'rgba(255,255,255,0.03)',
      borderBottom: '1px solid rgba(255,255,255,0.06)',
      alignItems: 'center',
      flexWrap: 'wrap'
    }}>
      <span style={{
        fontSize: 12,
        color: 'rgba(255,255,255,0.4)',
        fontWeight: 600,
        textTransform: 'uppercase',
        letterSpacing: '0.1em',
        marginRight: 4
      }}>
        Mode:
      </span>
      {PERSONALITIES.map(p => (
        <button
          key={p.id}
          onClick={() => onChange(p.id)}
          title={p.desc}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 14px',
            borderRadius: 20,
            border: current === p.id
              ? `2px solid ${MODE_COLORS[p.id]}`
              : '2px solid rgba(255,255,255,0.12)',
            background: current === p.id
              ? `${MODE_COLORS[p.id]}22`
              : 'transparent',
            color: current === p.id ? '#F3F4F6' : 'rgba(255,255,255,0.5)',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            boxShadow: current === p.id ? `0 0 12px ${MODE_COLORS[p.id]}44` : 'none'
          }}
        >
          <span>{p.emoji}</span>
          <span>{p.label}</span>
        </button>
      ))}
    </div>
  );
}
