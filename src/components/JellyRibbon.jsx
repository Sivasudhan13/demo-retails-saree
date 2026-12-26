import React, { useRef } from 'react';
import { RIBBON_ITEMS } from '../data/brand';
import { useStage } from '../engine/stage';

// Pseudocode 18: Bottom text ribbon that ripples like jelly and wobbles when the pointer crosses it.
export default function JellyRibbon() {
  const ribbonRef = useRef(null);
  const wobbleRef = useRef(0);
  const velRef = useRef(0);

  useStage(ribbonRef, (canvas, state, time, dt, reducedMotion) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Spring wobble when pointer approaches bottom
    const near = state.py > 0.2 && state.py < 0.9 ? 1 : 0;
    const target = near ? Math.sin(time * 8) * 3 : 0;
    const accel = (target - wobbleRef.current) * 40 - velRef.current * 5;
    velRef.current += accel * dt;
    wobbleRef.current += velRef.current * dt;

    ctx.fillStyle = '#2a0d0f';
    ctx.beginPath();
    ctx.moveTo(0, h);
    const segs = 24;
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const x = u * w;
      const dist = Math.abs(u - state.px);
      const bump = reducedMotion ? 0 : Math.exp(-dist * dist * 40) * wobbleRef.current;
      const wave = reducedMotion ? 0 : Math.sin(u * 12 + time * 2.2) * 1.5;
      ctx.lineTo(x, 4 + wave + bump);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  });

  const track = [...RIBBON_ITEMS, ...RIBBON_ITEMS];

  return (
    <div className="jelly-ribbon" aria-hidden="true">
      <canvas ref={ribbonRef} className="jelly-ribbon__canvas" />
      <div className="jelly-ribbon__marquee">
        {track.map((item, idx) => (
          <span key={idx} className="jelly-ribbon__item">
            <span className="jelly-ribbon__diamond">◆</span>
            <strong>{item.tag}</strong>
            <span>{item.text}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
