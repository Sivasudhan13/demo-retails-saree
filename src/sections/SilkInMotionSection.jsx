import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import { REELS } from '../data/sarees';
import { formatINR } from '../data/brand';
import { useShop } from '../store/shopStore';
import { useStage } from '../engine/stage';
import { drawSilkFold2D } from '../engine/silkShader';
import { SareeWomanSVG } from '../components/DrapeArtwork';
import PillButton from '../components/PillButton';

// Pseudocode 15: Drifting strip of upright reels; only center-adjacent cards animate.
function ReelPreviewCanvas({ reel, playing }) {
  const canvasRef = useRef(null);

  useStage(
    canvasRef,
    (canvas, _state, time, _dt, reducedMotion) => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      drawSilkFold2D(ctx, 0, 0, canvas.width, canvas.height, {
        warp: reel.warp,
        weft: reel.weft,
        zari: reel.zari,
        folds: 5,
        phase: playing && !reducedMotion ? time * 1.8 : 0.4,
        borderHeight: 0.12,
      });
    },
    [reel, playing]
  );

  return <canvas ref={canvasRef} className="reel-card__canvas" />;
}

export default function SilkInMotionSection() {
  const { addToBag, lastAddedId } = useShop();
  const [centerIdx, setCenterIdx] = useState(1); // Marina Morning default
  const [autoDrift, setAutoDrift] = useState(true);
  const [storyOpen, setStoryOpen] = useState(false);
  const [storyPaused, setStoryPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [storyProgress, setStoryProgress] = useState(0);

  // Auto-advance strip
  useEffect(() => {
    if (!autoDrift || storyOpen) return;
    const t = setInterval(() => {
      setCenterIdx((i) => (i + 1) % REELS.length);
    }, 3800);
    return () => clearInterval(t);
  }, [autoDrift, storyOpen]);

  // Story modal progress bar
  useEffect(() => {
    if (!storyOpen || storyPaused) return;
    const start = performance.now();
    let raf;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / 6000);
      setStoryProgress(p);
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setCenterIdx((i) => (i + 1) % REELS.length);
        setStoryProgress(0);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [storyOpen, storyPaused, centerIdx]);

  // Esc key closes full-screen reel
  useEffect(() => {
    if (!storyOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setStoryOpen(false);
      if (e.key === 'ArrowRight') {
        setCenterIdx((i) => (i + 1) % REELS.length);
        setStoryProgress(0);
      }
      if (e.key === 'ArrowLeft') {
        setCenterIdx((i) => (i - 1 + REELS.length) % REELS.length);
        setStoryProgress(0);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [storyOpen]);

  const activeReel = REELS[centerIdx];

  return (
    <section id="silk-in-motion" className="section-screen reels-section">
      <div className="reels-header">
        <div>
          <div className="eyebrow">The Muse Reels</div>
          <h2 className="section-heading">
            Silk, <span className="heading-shine">in motion.</span>
          </h2>
        </div>

        <div className="reels-header-right">
          <p className="reels-sub">
            Five drapes filmed the way they are lived in — lamp rooms, temple lanes, a morning by
            the sea. Tap the centre reel to watch it full screen, with sound.
          </p>
          <div className="reels-controls">
            <button
              type="button"
              className="round-arrow-btn"
              onClick={() => setCenterIdx((i) => (i - 1 + REELS.length) % REELS.length)}
              aria-label="Previous reel"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              className="round-arrow-btn round-arrow-btn--dark"
              onClick={() => setAutoDrift((d) => !d)}
              aria-label={autoDrift ? 'Pause reel strip' : 'Play reel strip'}
            >
              {autoDrift ? <Pause size={15} /> : <Play size={15} />}
            </button>
            <button
              type="button"
              className="round-arrow-btn"
              onClick={() => setCenterIdx((i) => (i + 1) % REELS.length)}
              aria-label="Next reel"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      <div className="reels-strip">
        {[-2, -1, 0, 1, 2].map((rel) => {
          const idx = ((centerIdx + rel) % REELS.length + REELS.length) % REELS.length;
          const reel = REELS[idx];
          const isCenter = rel === 0;
          const isNear = Math.abs(rel) <= 1;
          return (
            <article
              key={`${reel.id}-${rel}`}
              className={`reel-card ${isCenter ? 'is-center' : ''}`}
              style={{
                transform: `translateX(${rel * 108}%) scale(${
                  isCenter ? 1.06 : Math.abs(rel) === 1 ? 0.92 : 0.82
                }) rotate(${rel * 2.2}deg)`,
                zIndex: 10 - Math.abs(rel),
                opacity: Math.abs(rel) === 2 ? 0.78 : 1,
              }}
              onClick={() => {
                if (isCenter) {
                  setStoryProgress(0);
                  setStoryOpen(true);
                } else {
                  setCenterIdx(idx);
                }
              }}
            >
              <ReelPreviewCanvas reel={reel} playing={isNear && !storyOpen} />
              <div className="reel-card__figure">
                <SareeWomanSVG
                  image={`/images/model-${[7, 8, 2, 4, 5][idx % 5]}.png`}
                  warp={reel.warp}
                  weft={reel.weft}
                  zari={reel.zari}
                  blouse={reel.weft}
                  className="reel-card__svg"
                />
              </div>
              <div className="reel-card__top">
                <span className="reel-badge">● {reel.code}</span>
                <span className="reel-badge">{reel.duration}</span>
              </div>
              {isCenter && (
                <div className="reel-card__play" aria-hidden="true">
                  <Play size={22} fill="currentColor" />
                </div>
              )}
              <div className="reel-card__bottom">
                <span className="reel-card__fabric">{reel.fabric}</span>
                <h3 className="reel-card__title">{reel.title}</h3>
                <span className="reel-card__loc">{reel.location}</span>
              </div>
            </article>
          );
        })}
      </div>

      {/* Full-screen Story-style Reel Player */}
      {storyOpen && (
        <div
          className="story-modal"
          role="dialog"
          aria-label={activeReel.title}
          onPointerDown={() => setStoryPaused(true)}
          onPointerUp={() => setStoryPaused(false)}
        >
          <div className="story-modal__frame">
            <div className="story-bars">
              {REELS.map((r, i) => (
                <div key={r.id} className="story-bar">
                  <div
                    className="story-bar__fill"
                    style={{
                      width:
                        i < centerIdx
                          ? '100%'
                          : i === centerIdx
                          ? `${storyProgress * 100}%`
                          : '0%',
                    }}
                  />
                </div>
              ))}
            </div>

            <div className="story-header">
              <div>
                <strong>{activeReel.title}</strong>
                <span>{activeReel.location}</span>
              </div>
              <div className="story-header__btns">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMuted((m) => !m);
                  }}
                  aria-label={muted ? 'Unmute' : 'Mute'}
                >
                  {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setStoryOpen(false);
                  }}
                  aria-label="Close reel"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <ReelPreviewCanvas reel={activeReel} playing={!storyPaused} />
            <div className="story-figure">
              <SareeWomanSVG
                image={`/images/model-${[7, 8, 2, 4, 5][centerIdx % 5]}.png`}
                warp={activeReel.warp}
                weft={activeReel.weft}
                zari={activeReel.zari}
                blouse={activeReel.weft}
                className="story-figure__svg"
              />
            </div>

            {/* Tap left/right zones */}
            <button
              type="button"
              className="story-tap-zone story-tap-zone--left"
              onClick={(e) => {
                e.stopPropagation();
                setCenterIdx((i) => (i - 1 + REELS.length) % REELS.length);
                setStoryProgress(0);
              }}
              aria-label="Previous story"
            />
            <button
              type="button"
              className="story-tap-zone story-tap-zone--right"
              onClick={(e) => {
                e.stopPropagation();
                setCenterIdx((i) => (i + 1) % REELS.length);
                setStoryProgress(0);
              }}
              aria-label="Next story"
            />

            <div className="story-footer" onClick={(e) => e.stopPropagation()}>
              <div>
                <div className="story-footer__name">{activeReel.title}</div>
                <div className="story-footer__price">{formatINR(activeReel.price)}</div>
              </div>
              <PillButton
                variant="white"
                icon="plus"
                added={lastAddedId === activeReel.id}
                onClick={() =>
                  addToBag({
                    id: activeReel.id,
                    name: activeReel.title,
                    price: activeReel.price,
                    warp: activeReel.warp,
                    weft: activeReel.weft,
                  })
                }
              >
                Add to bag
              </PillButton>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
