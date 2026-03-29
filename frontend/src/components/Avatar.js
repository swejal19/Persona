import React, { useEffect, useRef } from 'react';

const COLORS = {
  friendly:     { p: '#7C3AED', s: '#A855F7', glow: 'rgba(124,58,237,' },
  professional: { p: '#1D4ED8', s: '#60A5FA', glow: 'rgba(29,78,216,' },
  genz:         { p: '#BE185D', s: '#F472B6', glow: 'rgba(190,24,93,' },
};

const FACE = { positive: '😄', negative: '🤔', neutral: '🙂' };

export default function Avatar({ isTalking, personality, sentiment }) {
  const canvasRef = useRef(null);
  const rafRef    = useRef(null);
  const tRef      = useRef(0);
  const col = COLORS[personality] || COLORS.friendly;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const S = canvas.width;          // 220
    const cx = S / 2, cy = S / 2;

    function draw() {
      tRef.current += 1;
      const t = tRef.current;
      ctx.clearRect(0, 0, S, S);

      // ── outer glow ──
      const pulse = isTalking
        ? 0.55 + 0.45 * Math.sin(t * 0.13)
        : 0.18 + 0.08 * Math.sin(t * 0.025);
      const gr = ctx.createRadialGradient(cx, cy, 55, cx, cy, 110);
      gr.addColorStop(0, col.glow + (pulse * 0.7).toFixed(2) + ')');
      gr.addColorStop(1, 'transparent');
      ctx.beginPath(); ctx.arc(cx, cy, 110, 0, Math.PI * 2);
      ctx.fillStyle = gr; ctx.fill();

      // ── orbit particles (talking) ──
      if (isTalking) {
        for (let i = 0; i < 4; i++) {
          const a = t * 0.045 + (i * Math.PI) / 2;
          const r = 88 + Math.sin(t * 0.08 + i) * 6;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 5, 0, Math.PI * 2);
          ctx.fillStyle = col.s + 'cc';
          ctx.fill();
        }
      }

      // ── idle breathing ring ──
      if (!isTalking) {
        const alpha = 0.25 + 0.12 * Math.sin(t * 0.03);
        ctx.beginPath(); ctx.arc(cx, cy, 78, 0, Math.PI * 2);
        ctx.strokeStyle = col.s + Math.round(alpha * 255).toString(16).padStart(2,'0');
        ctx.lineWidth = 2.5; ctx.stroke();
      }

      // ── avatar circle ──
      const bg = ctx.createRadialGradient(cx - 18, cy - 18, 8, cx, cy, 70);
      bg.addColorStop(0, col.s);
      bg.addColorStop(1, col.p);
      ctx.beginPath(); ctx.arc(cx, cy, 70, 0, Math.PI * 2);
      ctx.fillStyle = bg; ctx.fill();

      // shine
      const shine = ctx.createRadialGradient(cx - 22, cy - 22, 2, cx - 10, cy - 10, 42);
      shine.addColorStop(0, 'rgba(255,255,255,0.28)');
      shine.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = shine; ctx.fill();

      // ── face ──
      const bob = isTalking ? Math.sin(t * 0.22) * 3 : Math.sin(t * 0.035) * 2;
      ctx.font = '46px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(FACE[sentiment] || '🙂', cx, cy + bob);

      // ── sound wave bars (talking) ──
      if (isTalking) {
        const bars = 5;
        for (let i = 0; i < bars; i++) {
          const bx = cx + (i - (bars - 1) / 2) * 13;
          const bh = 6 + Math.abs(Math.sin(t * 0.18 + i * 0.9)) * 22;
          ctx.beginPath();
          ctx.roundRect(bx - 4, cy + 82 - bh / 2, 8, bh, 4);
          ctx.fillStyle = col.s + 'cc'; ctx.fill();
        }
      }

      rafRef.current = requestAnimationFrame(draw);
    }

    draw();
    return () => cancelAnimationFrame(rafRef.current);
  }, [isTalking, personality, sentiment, col]);

  return (
    <div className="avatar-wrap">
      <canvas ref={canvasRef} width={220} height={220} className="avatar-canvas" />
      <div className="avatar-status" style={{ color: isTalking ? col.s : 'rgba(255,255,255,0.38)' }}>
        {isTalking ? '🔊 Speaking...' : '👂 Listening'}
      </div>
    </div>
  );
}