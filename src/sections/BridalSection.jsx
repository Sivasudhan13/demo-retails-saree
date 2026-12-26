import React, { useRef, useState } from 'react';
import { Heart, Flame } from 'lucide-react';
import { BRIDAL_LAMPS } from '../data/sarees';
import { formatINR } from '../data/brand';
import { useShop } from '../store/shopStore';
import { useStage } from '../engine/stage';
import { SareeWomanSVG } from '../components/DrapeArtwork';
import PillButton from '../components/PillButton';

// Pseudocode 16: Temple corridor before dawn; pointer carries a flame that lights brass lamps.
export default function BridalSection() {
  const { addToBag, toggleWishlist, isWishlisted, lastAddedId } = useShop();
  const [litMask, setLitMask] = useState([true, false, false, true, false, false, false]);
  const [activeIdx, setActiveIdx] = useState(3); // Arakku Nischayam Silk
  const [pointer, setPointer] = useState({ x: 0.5, y: 0.55 });
  const canvasRef = useRef(null);
  const petalsRef = useRef(
    Array.from({ length: 18 }, (_, i) => ({
      x: (i * 0.058 + 0.03) % 1,
      y: (i * 0.13) % 1,
      speed: 0.04 + (i % 5) * 0.015,
      size: 3 + (i % 3) * 1.6,
      phase: i * 1.1,
    }))
  );

  const litCount = litMask.filter(Boolean).length;
  const activeBride = BRIDAL_LAMPS[activeIdx];

  const igniteLamp = (idx) => {
    setLitMask((prev) => {
      const next = [...prev];
      next[idx] = true;
      return next;
    });
    setActiveIdx(idx);
  };

  useStage(
    canvasRef,
    (canvas, state, time, dt, reducedMotion) => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Stone temple corridor pillars
      ctx.fillStyle = '#120c09';
      ctx.fillRect(0, 0, w, h);

      const pillarPositions = [0.06, 0.16, 0.27, 0.73, 0.84, 0.94];
      pillarPositions.forEach((px, idx) => {
        const pw = w * (idx === 2 || idx === 3 ? 0.055 : 0.04);
        const x = px * w - pw / 2;
        const g = ctx.createLinearGradient(x, 0, x + pw, 0);
        g.addColorStop(0, '#17100c');
        g.addColorStop(0.5, '#2b1e16');
        g.addColorStop(1, '#120c09');
        ctx.fillStyle = g;
        ctx.fillRect(x, 0, pw, h);
      });

      // Warm radial glow from hand flame + lit lamps
      const addGlow = (gx, gy, radius, alpha) => {
        const grad = ctx.createRadialGradient(gx, gy, 2, gx, gy, radius);
        grad.addColorStop(0, `rgba(255, 210, 120, ${alpha})`);
        grad.addColorStop(0.4, `rgba(220, 125, 35, ${alpha * 0.45})`);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(gx - radius, gy - radius, radius * 2, radius * 2);
      };

      // Hand flame glow
      addGlow(state.px * w, state.py * h, Math.min(w, h) * 0.42, 0.36);

      // Lit lamps glow
      litMask.forEach((isLit, i) => {
        if (!isLit) return;
        const lx = ((i + 0.7) / 7.4) * w;
        const ly = h * 0.81;
        const flicker = reducedMotion ? 1 : 0.92 + Math.sin(time * 9 + i * 2) * 0.08;
        addGlow(lx, ly, Math.min(w, h) * 0.3, 0.34 * flicker);
      });

      // Center marigold arch glow
      addGlow(w * 0.5, h * 0.52, Math.min(w, h) * 0.46, 0.28);

      // Falling marigold petals
      petalsRef.current.forEach((p) => {
        if (!reducedMotion) {
          p.y = (p.y + p.speed * dt) % 1;
        }
        const px = (p.x + Math.sin(time * 1.3 + p.phase) * 0.015) * w;
        const py = p.y * h;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(time + p.phase);
        ctx.fillStyle = 'rgba(235, 132, 24, 0.78)';
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    },
    [litMask]
  );

  return (
    <section
      id="bridal"
      className="section-screen bridal-section"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setPointer({
          x: (e.clientX - r.left) / Math.max(1, r.width),
          y: (e.clientY - r.top) / Math.max(1, r.height),
        });
      }}
    >
      <canvas ref={canvasRef} className="bridal-canvas" />

      {/* Pointer-carried flame */}
      <div
        className="bridal-hand-flame"
        style={{
          left: `${pointer.x * 100}%`,
          top: `${pointer.y * 100}%`,
        }}
        aria-hidden="true"
      />

      {/* Left title & lamp counter */}
      <div className="bridal-left">
        <div className="eyebrow eyebrow--light">For the muhurtham, and every vow after</div>
        <h2 className="section-heading section-heading--light">
          The Bridal <span className="heading-shine">Collection.</span>
        </h2>
        <p className="bridal-sub">
          Carry the flame. Touch a lamp and its bride steps into the light.
        </p>

        <div className="bridal-lamp-counter" aria-live="polite">
          <div className="bridal-lamp-counter__flames">
            {litMask.map((lit, i) => (
              <Flame
                key={i}
                size={15}
                className={lit ? 'is-lit' : ''}
                fill={lit ? '#f2a438' : 'none'}
              />
            ))}
          </div>
          <span>{litCount} of 7 lamps lit</span>
        </div>
      </div>

      {/* Center marigold arch & active bride */}
      <div className="bridal-arch-stage">
        <div className="bridal-marigold-arch" aria-hidden="true" />
        <div className="bridal-bride-wrap" key={activeBride.id}>
          <SareeWomanSVG
            image={`/images/model-${[2, 7, 5, 2, 4, 3, 1][activeIdx % 7]}.png`}
            warp={activeBride.warp}
            weft={activeBride.weft}
            zari={activeBride.zari}
            blouse={activeBride.weft}
            pose="bridal"
            className="bridal-bride-svg"
          />
        </div>
      </div>

      {/* Right active bride details */}
      <div className="bridal-right">
        <h3 className="bridal-name">{activeBride.name}</h3>
        <p className="bridal-detail">{activeBride.detail}</p>
        <div className="bridal-price">{formatINR(activeBride.price)}</div>
        <div className="bridal-actions">
          <PillButton
            variant="kumkum"
            icon="plus"
            added={lastAddedId === activeBride.id}
            onClick={() => addToBag(activeBride)}
          >
            Add to bag
          </PillButton>
          <button
            type="button"
            className={`circle-heart-btn ${isWishlisted(activeBride.id) ? 'is-active' : ''}`}
            onClick={() => toggleWishlist(activeBride)}
            aria-label="Save bridal saree to wishlist"
          >
            <Heart size={16} fill={isWishlisted(activeBride.id) ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>

      {/* Seven interactive brass lamps */}
      <div className="bridal-lamps-row" role="group" aria-label="Seven brass bridal lamps">
        {BRIDAL_LAMPS.map((lamp, idx) => {
          const isLit = litMask[idx];
          const isActive = activeIdx === idx;
          return (
            <button
              key={lamp.id}
              type="button"
              className={`brass-lamp ${isLit ? 'is-lit' : ''} ${isActive ? 'is-active' : ''}`}
              onPointerEnter={() => igniteLamp(idx)}
              onClick={() => igniteLamp(idx)}
              aria-label={`Light lamp ${idx + 1}: ${lamp.name}`}
              aria-pressed={isLit}
            >
              <span className="brass-lamp__flame" />
              <svg viewBox="0 0 80 120" className="brass-lamp__svg" aria-hidden="true">
                <defs>
                  <linearGradient id={`brass-grad-${idx}`} x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor={isLit ? '#7a4d11' : '#3d2e1f'} />
                    <stop offset="28%" stopColor={isLit ? '#f9df8d' : '#78624a'} />
                    <stop offset="52%" stopColor={isLit ? '#d49d35' : '#574534'} />
                    <stop offset="82%" stopColor={isLit ? '#fbe69c' : '#6e5942'} />
                    <stop offset="100%" stopColor={isLit ? '#5c3708' : '#2e2217'} />
                  </linearGradient>
                </defs>
                {/* Kalasam / finial behind flame */}
                <path d="M36,24 C36,16 40,12 40,8 C40,12 44,16 44,24 Z" fill={`url(#brass-grad-${idx})`} />
                {/* Glowing oil pool inside bowl */}
                {isLit && <ellipse cx="40" cy="34" rx="22" ry="5" fill="#ffbe42" opacity="0.88" />}
                {/* Lotus-rimmed Agal oil bowl */}
                <path
                  d="M14,34 C16,44 26,48 40,48 C54,48 64,44 66,34 C58,38 50,39 40,39 C30,39 22,38 14,34 Z"
                  fill={`url(#brass-grad-${idx})`}
                />
                <ellipse cx="40" cy="34" rx="26" ry="5.5" fill="none" stroke={isLit ? '#fae08c' : '#6e5942'} strokeWidth="1.5" />
                {/* Turned ribbed central stem */}
                <path
                  d="M35,48 L45,48 L44,58 L47,62 L44,66 L44,82 L48,88 L32,88 L36,82 L36,66 L33,62 L36,58 Z"
                  fill={`url(#brass-grad-${idx})`}
                />
                {/* Stepped temple pedestal base */}
                <path d="M24,88 L56,88 L62,102 L18,102 Z" fill={`url(#brass-grad-${idx})`} />
                <rect x="13" y="102" width="54" height="7" rx="3.5" fill={`url(#brass-grad-${idx})`} />
                <rect x="9" y="109" width="62" height="5" rx="2.5" fill={isLit ? '#8a5914' : '#33261a'} />
              </svg>
            </button>
          );
        })}
      </div>
    </section>
  );
}
