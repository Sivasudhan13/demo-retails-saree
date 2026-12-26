import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Heart } from 'lucide-react';
import { MUSE_PANELS } from '../data/sarees';
import { formatINR } from '../data/brand';
import { useShop } from '../store/shopStore';
import { useStage } from '../engine/stage';
import { SareeWomanSVG } from '../components/DrapeArtwork';
import PillButton from '../components/PillButton';

// Pseudocode 12: One endless saree curving through a dark theatre with woven panels.
export default function TheMuseSection() {
  const { addToBag, toggleWishlist, isWishlisted, lastAddedId } = useShop();
  const [activeIdx, setActiveIdx] = useState(0);
  const canvasRef = useRef(null);
  const scrollPosRef = useRef(0);
  const targetPosRef = useRef(0);
  const dragRef = useRef(null);

  const stepPanel = (dir) => {
    targetPosRef.current += dir;
    const n = MUSE_PANELS.length;
    setActiveIdx(((Math.round(targetPosRef.current) % n) + n) % n);
  };

  useStage(
    canvasRef,
    (canvas, _state, time, dt, reducedMotion) => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Gentle auto-drift when not dragged
      if (!dragRef.current && !reducedMotion) {
        targetPosRef.current += dt * 0.12;
      }
      const k = 1 - Math.exp(-6 * dt);
      scrollPosRef.current += (targetPosRef.current - scrollPosRef.current) * k;

      const n = MUSE_PANELS.length;
      const centerIdx = ((Math.round(scrollPosRef.current) % n) + n) % n;
      if (centerIdx !== activeIdx) setActiveIdx(centerIdx);

      // Draw flowing saree ribbon spine from left-bottom through center-top to right
      const pts = 70;
      const ribbonHalfH = h * 0.34;
      const spine = [];
      for (let i = 0; i <= pts; i++) {
        const u = i / pts;
        const x = u * w * 1.15 - w * 0.075;
        const y =
          h * 0.56 -
          Math.sin(u * Math.PI * 1.15) * h * 0.22 +
          Math.sin(u * 7.0 + (reducedMotion ? 0 : time * 0.6)) * h * 0.025;
        const scale = 0.72 + Math.sin(u * Math.PI) * 0.36;
        spine.push({ x, y, scale });
      }

      // Crimson silk ribbon body
      ctx.save();
      const grad = ctx.createLinearGradient(0, h * 0.15, w, h * 0.85);
      grad.addColorStop(0, '#4f0812');
      grad.addColorStop(0.35, '#8e1324');
      grad.addColorStop(0.55, '#a8182b');
      grad.addColorStop(0.8, '#730c1a');
      grad.addColorStop(1, '#3b060d');

      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const p = spine[i];
        const py = p.y - ribbonHalfH * p.scale;
        if (i === 0) ctx.moveTo(p.x, py);
        else ctx.lineTo(p.x, py);
      }
      for (let i = pts; i >= 0; i--) {
        const p = spine[i];
        const py = p.y + ribbonHalfH * p.scale;
        ctx.lineTo(p.x, py);
      }
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Top & bottom gold zari borders
      const drawBorder = (sign) => {
        ctx.beginPath();
        for (let i = 0; i <= pts; i++) {
          const p = spine[i];
          const py = p.y + sign * (ribbonHalfH * 0.9 * p.scale);
          if (i === 0) ctx.moveTo(p.x, py);
          else ctx.lineTo(p.x, py);
        }
        ctx.strokeStyle = '#e5bc5b';
        ctx.lineWidth = Math.max(4, h * 0.024);
        ctx.stroke();

        ctx.beginPath();
        for (let i = 0; i <= pts; i++) {
          const p = spine[i];
          const py = p.y + sign * (ribbonHalfH * 0.79 * p.scale);
          if (i === 0) ctx.moveTo(p.x, py);
          else ctx.lineTo(p.x, py);
        }
        ctx.strokeStyle = '#b8862f';
        ctx.lineWidth = Math.max(2, h * 0.008);
        ctx.stroke();
      };
      drawBorder(-1);
      drawBorder(1);
      ctx.restore();
    },
    [activeIdx]
  );

  const current = MUSE_PANELS[activeIdx];
  const n = MUSE_PANELS.length;

  return (
    <section
      id="the-muse"
      className="section-screen muse-section"
      onPointerDown={(e) => {
        dragRef.current = { x: e.clientX, pos: targetPosRef.current };
      }}
      onPointerMove={(e) => {
        if (!dragRef.current) return;
        const dx = e.clientX - dragRef.current.x;
        targetPosRef.current = dragRef.current.pos - dx / 220;
      }}
      onPointerUp={() => {
        dragRef.current = null;
      }}
      onPointerCancel={() => {
        dragRef.current = null;
      }}
    >
      <canvas ref={canvasRef} className="muse-canvas" />

      <div className="muse-header">
        <div className="eyebrow eyebrow--light">The Muse</div>
        <h2 className="section-heading section-heading--light">
          One endless <span className="heading-shine">saree.</span>
        </h2>
      </div>

      {/* Woven portrait panels along the saree */}
      <div className="muse-panels-stage">
        {[-1, 0, 1].map((rel) => {
          const idx = ((activeIdx + rel) % n + n) % n;
          const panel = MUSE_PANELS[idx];
          const isCenter = rel === 0;
          return (
            <div
              key={`${panel.id}-${rel}`}
              className={`muse-panel ${isCenter ? 'is-center' : ''}`}
              style={{
                transform: `translateX(${rel * 115}%) scale(${isCenter ? 1 : 0.84}) rotateY(${
                  rel * -14
                }deg)`,
                background: panel.portraitBg,
                opacity: isCenter ? 1 : 0.72,
              }}
              onClick={() => rel !== 0 && stepPanel(rel)}
            >
              <div className="muse-panel__gold-frame" />
              <SareeWomanSVG
                image={`/images/model-${[2, 7, 5, 4, 1, 8, 3, 5, 6, 2][idx % 10]}.png`}
                warp={panel.sareeColor}
                weft="#3d0810"
                zari={panel.zari}
                blouse="#24080c"
                className="muse-panel__svg"
              />
            </div>
          );
        })}
      </div>

      {/* Bottom controls & active panel metadata */}
      <div className="muse-footer">
        <div className="muse-nav">
          <button
            type="button"
            className="round-arrow-btn round-arrow-btn--dark"
            onClick={() => stepPanel(-1)}
            aria-label="Previous muse drape"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="muse-counter">
            <strong>{activeIdx + 1}</strong> of {n}
          </span>
          <button
            type="button"
            className="round-arrow-btn round-arrow-btn--dark"
            onClick={() => stepPanel(1)}
            aria-label="Next muse drape"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="muse-meta">
          <span className="muse-meta__fabric">{current.fabric}</span>
          <h3 className="muse-meta__name">{current.name}</h3>
          <p className="muse-meta__desc">{current.desc}</p>
          <div className="muse-meta__price">{formatINR(current.price)}</div>
          <div className="muse-meta__actions">
            <PillButton
              variant="white"
              icon="plus"
              added={lastAddedId === current.id}
              onClick={() => addToBag(current)}
            >
              Add to bag
            </PillButton>
            <button
              type="button"
              className={`circle-heart-btn ${isWishlisted(current.id) ? 'is-active' : ''}`}
              onClick={() => toggleWishlist(current)}
              aria-label="Save to wishlist"
            >
              <Heart size={16} fill={isWishlisted(current.id) ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
