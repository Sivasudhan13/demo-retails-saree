import React, { useEffect, useRef, useState } from 'react';
import { MOODS } from '../data/sarees';
import { BRAND } from '../data/brand';
import { useStage } from '../engine/stage';
import { drawSilkFold2D } from '../engine/silkShader';
import { SareeWomanSVG } from '../components/DrapeArtwork';
import PillButton from '../components/PillButton';

// Pseudocode 9: Six temple arches, each closed by a silk curtain that keeps its width
// (gathers into deeper folds as it parts) and reveals a 2-layer parallax portrait.
function MoodArch({ mood, isOpen, onOpen, onStepInside, pointer }) {
  const canvasRef = useRef(null);
  const openAmtRef = useRef(isOpen ? 1 : 0);

  useStage(
    canvasRef,
    (canvas, _state, time, dt, reducedMotion) => {
      const target = isOpen ? 1 : 0;
      const k = 1 - Math.exp(-(reducedMotion ? 20 : 6.5) * dt);
      openAmtRef.current += (target - openAmtRef.current) * k;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const open = openAmtRef.current;
      // Half-curtain always holds the same amount of cloth -> more folds when gathered
      const curtainW = (w * 0.52) * (1 - open * 0.76);
      const folds = 6 + open * 7;
      const sway = reducedMotion ? 0 : Math.sin(time * 1.4) * 0.35;

      // Left curtain panel
      drawSilkFold2D(ctx, 0, 0, curtainW, h, {
        warp: mood.warp,
        weft: mood.weft,
        zari: mood.zari,
        folds,
        phase: sway,
        borderHeight: 0.16,
      });

      // Right curtain panel
      drawSilkFold2D(ctx, w - curtainW, 0, curtainW, h, {
        warp: mood.warp,
        weft: mood.weft,
        zari: mood.zari,
        folds,
        phase: -sway + 1.2,
        borderHeight: 0.16,
      });
    },
    [isOpen, mood]
  );

  const pxOffset = (pointer.x - 0.5) * 18;
  const pyOffset = (pointer.y - 0.5) * 12;

  return (
    <div
      className={`mood-arch ${isOpen ? 'is-open' : ''}`}
      onMouseEnter={onOpen}
      onClick={onOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}
      aria-expanded={isOpen}
      aria-label={`${mood.title}: ${mood.caption}`}
    >
      <div className="mood-arch__frame">
        {/* Two-layer parallax scene behind curtain */}
        <div
          className="mood-arch__wall"
          style={{
            background: mood.wallBg,
            transform: isOpen ? `translate3d(${pxOffset * 0.4}px, ${pyOffset * 0.4}px, 0) scale(1.06)` : 'none',
          }}
        />
        <div
          className="mood-arch__woman"
          style={{
            transform: isOpen ? `translate3d(${pxOffset * 1.1}px, ${pyOffset * 0.8}px, 0)` : 'none',
          }}
        >
          <SareeWomanSVG
            image={`/images/model-${(MOODS.indexOf(mood) % 8) + 1}.png`}
            warp={mood.sareeColor}
            weft={mood.weft}
            zari={mood.zari}
            blouse={mood.blouseColor}
            className="mood-arch__svg"
          />
        </div>

        {/* Silk curtain canvas */}
        <canvas ref={canvasRef} className="mood-arch__curtain" />

        {/* Gold temple arch rim */}
        <svg className="mood-arch__rim" viewBox="0 0 200 420" preserveAspectRatio="none" aria-hidden="true">
          <path
            d="M4,420 L4,125 C4,75 45,62 100,14 C155,62 196,75 196,125 L196,420"
            fill="none"
            stroke="#d4a23f"
            strokeWidth="5"
          />
          <circle cx="100" cy="10" r="5" fill="#e5bc5b" />
        </svg>

        {isOpen && (
          <div className="mood-arch__overlay">
            <p className="mood-arch__caption">{mood.caption}</p>
            <PillButton
              variant="white"
              icon="arrow"
              onClick={(e) => {
                e.stopPropagation();
                onStepInside(mood.targetSection);
              }}
            >
              Step inside
            </PillButton>
          </div>
        )}
      </div>

      <span className={`mood-arch__title ${isOpen ? 'is-open' : ''}`}>{mood.title}</span>
    </div>
  );
}

export default function SixMoodsSection() {
  const [openIdx, setOpenIdx] = useState(3); // Festive Radiance open initially
  const [touched, setTouched] = useState(false);
  const [pointer, setPointer] = useState({ x: 0.5, y: 0.5 });

  useEffect(() => {
    if (touched) return;
    const t = setInterval(() => {
      setOpenIdx((i) => (i + 1) % MOODS.length);
    }, 4500);
    return () => clearInterval(t);
  }, [touched]);

  const handleStepInside = (sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="moods"
      className="section-screen moods-section"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setPointer({
          x: (e.clientX - r.left) / Math.max(1, r.width),
          y: (e.clientY - r.top) / Math.max(1, r.height),
        });
      }}
    >
      <div className="moods-header">
        <div>
          <div className="eyebrow">The {BRAND.name} archive, since {BRAND.estd}</div>
          <h2 className="section-heading">
            Six moods. <span className="heading-shine">Timeless drapes.</span>
          </h2>
        </div>
        <p className="moods-sub">
          Six windows, six silks. Draw a curtain aside to see who is wearing it.
        </p>
      </div>

      <div className="moods-row">
        {MOODS.map((mood, idx) => (
          <MoodArch
            key={mood.id}
            mood={mood}
            isOpen={openIdx === idx}
            onOpen={() => {
              setTouched(true);
              setOpenIdx(idx);
            }}
            onStepInside={handleStepInside}
            pointer={pointer}
          />
        ))}
      </div>
    </section>
  );
}
