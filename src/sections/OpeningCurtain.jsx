import React, { useEffect, useState, useRef } from 'react';
import AruviCrest from '../components/AruviCrest';
import { BRAND } from '../data/brand';
import { drawSilkFold2D } from '../engine/silkShader';

// Pseudocode 5 & 6: Stitched logo opening + falling red Kanjivaram silk that hides the transition.
export default function OpeningCurtain({ onDone }) {
  const [phase, setPhase] = useState('stitch'); // 'stitch' | 'silk' | 'drop' | 'done'
  const [progress, setProgress] = useState(0);
  const [yearNum, setYearNum] = useState(1900);
  const canvasRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setProgress(1);
      setYearNum(1952);
      const t = setTimeout(() => {
        setPhase('done');
        onDone?.();
      }, 650);
      return () => clearTimeout(t);
    }

    const start = performance.now();
    const tick = (now) => {
      const elapsed = (now - start) / 1000;
      const p = Math.min(1, elapsed / 2.2);
      setProgress(p);

      // Year counter rolls up to 1952
      const yr = Math.round(1900 + 52 * Math.min(1, Math.max(0, (elapsed - 0.55) / 1.1)));
      setYearNum(yr);

      if (elapsed < 2.3) {
        rafRef.current = requestAnimationFrame(tick);
      } else if (elapsed < 3.4) {
        setPhase('silk');
        rafRef.current = requestAnimationFrame(tick);
      } else if (elapsed < 4.2) {
        setPhase('drop');
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setPhase('done');
        onDone?.();
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [onDone]);

  // Draw the falling red silk with ARUVI woven in its border
  useEffect(() => {
    if (phase !== 'silk' && phase !== 'drop') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let anim;
    const t0 = performance.now();
    const render = (now) => {
      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawSilkFold2D(ctx, 0, 0, canvas.width, canvas.height, {
        warp: '#9a1426',
        weft: '#580a16',
        zari: '#e8c160',
        folds: 9,
        phase: t * 1.4,
        borderHeight: 0.16,
      });

      // Woven ARUVI in dark maroon border band
      ctx.save();
      ctx.fillStyle = '#e8c160';
      ctx.font = '700 22px "Cormorant Garamond", Georgia, serif';
      const yPos = canvas.height * 0.91;
      for (let x = 40; x < canvas.width; x += 260) {
        ctx.fillText(`◆   ${BRAND.name.toUpperCase()}   ◆`, x, yPos);
      }
      ctx.restore();
      anim = requestAnimationFrame(render);
    };
    anim = requestAnimationFrame(render);
    return () => cancelAnimationFrame(anim);
  }, [phase]);

  if (phase === 'done') return null;

  const handleSkip = () => {
    cancelAnimationFrame(rafRef.current);
    setPhase('done');
    onDone?.();
  };

  return (
    <div className={`opening-curtain opening-curtain--${phase}`} aria-hidden={phase === 'done'}>
      {/* Red thread crossing the white page */}
      {phase === 'stitch' && (
        <div
          className="opening-thread"
          style={{
            transform: `scaleX(${Math.min(1, progress * 2.2)})`,
            opacity: progress > 0.45 ? 0 : 1,
          }}
        />
      )}

      {/* Falling red silk behind logo */}
      {(phase === 'silk' || phase === 'drop') && (
        <canvas ref={canvasRef} className="opening-silk-canvas" />
      )}

      <div className={`opening-logo-wrap ${phase === 'silk' || phase === 'drop' ? 'is-lifting' : ''}`}>
        <AruviCrest size="lg" stitched progress={progress} />
        <div className="opening-estd" style={{ opacity: progress > 0.55 ? 1 : 0 }}>
          <span>ESTD</span>
          <span className="opening-year">{yearNum}</span>
          {progress > 0.88 && <span className="opening-seal" title="Lotus Seal">❀</span>}
        </div>
      </div>

      <button type="button" className="opening-skip" onClick={handleSkip}>
        Skip
      </button>
    </div>
  );
}
