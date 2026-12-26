import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Heart } from 'lucide-react';
import { HERO_SILKS } from '../data/sarees';
import { formatINR } from '../data/brand';
import { useShop } from '../store/shopStore';
import { useStage } from '../engine/stage';
import { createSilkProgram, hexToRgbNorm, drawSilkFold2D } from '../engine/silkShader';
import { SareeWomanSVG } from '../components/DrapeArtwork';
import PillButton from '../components/PillButton';

// Prompt 6 & Pseudocode 8: Hanging silk hero with stitched gold headline,
// WebGL two-thread shot silk shader, and rolling-fold transition between 8 silks.
export default function HeroSection() {
  const { addToBag, toggleWishlist, isWishlisted, lastAddedId } = useShop();
  const [index, setIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState(0);
  const [touched, setTouched] = useState(false);

  const wipeRef = useRef({ active: 0, progress: 0, target: 0 });
  const canvasRef = useRef(null);
  const glStateRef = useRef(null);
  const dragStartX = useRef(null);

  const currentSilk = HERO_SILKS[index];
  const prevSilk = HERO_SILKS[prevIndex];

  const selectSilk = useCallback(
    (nextIdx, fromUser = true) => {
      if (fromUser) setTouched(true);
      const wrapped = (nextIdx + HERO_SILKS.length) % HERO_SILKS.length;
      if (wrapped === index) return;
      setPrevIndex(index);
      setIndex(wrapped);
      wipeRef.current = { active: 1, progress: 0, target: 1 };
    },
    [index]
  );

  // Auto-showcase all 8 silks once until touched
  useEffect(() => {
    if (touched) return;
    const timer = setInterval(() => {
      setIndex((curr) => {
        const next = (curr + 1) % HERO_SILKS.length;
        setPrevIndex(curr);
        wipeRef.current = { active: 1, progress: 0, target: 1 };
        return next;
      });
    }, 5200);
    return () => clearInterval(timer);
  }, [touched]);

  useStage(
    canvasRef,
    (canvas, state, time, dt, reducedMotion) => {
      const wipe = wipeRef.current;
      if (wipe.active) {
        wipe.progress = Math.min(1, wipe.progress + dt * (reducedMotion ? 6 : 1.45));
        if (wipe.progress >= 1) {
          wipe.active = 0;
        }
      }

      if (!glStateRef.current) {
        const gl = canvas.getContext('webgl', { antialias: true, alpha: false });
        if (gl) {
          const prog = createSilkProgram(gl);
          if (prog) {
            glStateRef.current = { mode: 'webgl', gl, prog };
          }
        }
        if (!glStateRef.current) {
          glStateRef.current = { mode: '2d', ctx: canvas.getContext('2d') };
        }
      }

      const renderer = glStateRef.current;
      if (renderer.mode === 'webgl') {
        const { gl, prog } = renderer;
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.useProgram(prog.prog);

        const sA = wipe.active ? prevSilk : currentSilk;
        const sB = currentSilk;

        gl.uniform1f(prog.uniforms.time, reducedMotion ? 0 : time);
        gl.uniform2f(prog.uniforms.pointer, state.px, state.py);
        gl.uniform2f(prog.uniforms.resolution, canvas.width, canvas.height);
        gl.uniform3fv(prog.uniforms.warpA, hexToRgbNorm(sA.warp));
        gl.uniform3fv(prog.uniforms.weftA, hexToRgbNorm(sA.weft));
        gl.uniform3fv(prog.uniforms.zariA, hexToRgbNorm(sA.zari));
        gl.uniform3fv(prog.uniforms.warpB, hexToRgbNorm(sB.warp));
        gl.uniform3fv(prog.uniforms.weftB, hexToRgbNorm(sB.weft));
        gl.uniform3fv(prog.uniforms.zariB, hexToRgbNorm(sB.zari));
        gl.uniform1f(prog.uniforms.wipe, wipe.progress);
        gl.uniform1f(prog.uniforms.wipeActive, wipe.active);
        gl.uniform1f(prog.uniforms.darkMode, 0.0);

        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else if (renderer.ctx) {
        drawSilkFold2D(renderer.ctx, 0, 0, canvas.width, canvas.height, {
          warp: currentSilk.warp,
          weft: currentSilk.weft,
          zari: currentSilk.zari,
          folds: 8,
          phase: reducedMotion ? 0 : time * 0.8,
        });
      }
    },
    [currentSilk, prevSilk]
  );

  const onPointerDown = (e) => {
    dragStartX.current = e.clientX;
  };
  const onPointerUp = (e) => {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(dx) > 45) {
      selectSilk(dx < 0 ? index + 1 : index - 1, true);
    }
  };

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const wishlisted = isWishlisted(currentSilk.id);

  return (
    <section
      id="hero"
      className="section-screen hero-section"
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
    >
      <canvas ref={canvasRef} className="hero-canvas" />

      {/* Stitched gold headline bending across the hanging cloth */}
      <div className="hero-headline-wrap" aria-hidden="true">
        <div className="hero-headline-col hero-headline-col--left">
          <span>Silk</span>
          <span>for the</span>
        </div>
        <div className="hero-headline-col hero-headline-col--right">
          <span>woven</span>
          <span>divine.</span>
        </div>
      </div>

      {/* Woman standing in front, wearing the active silk */}
      <div className="hero-model-stage">
        <SareeWomanSVG
          image={`/images/model-${index + 1}.png`}
          warp={currentSilk.warp}
          weft={currentSilk.weft}
          zari={currentSilk.zari}
          blouse={currentSilk.blouse}
          pose="hero"
          className="hero-model-svg"
        />
      </div>

      {/* Left editorial copy + CTAs */}
      <div className="hero-left-panel">
        <p className="hero-copy">
          Handwoven silk sarees from the temple looms of Kanchipuram, bordered in real zari.
        </p>
        <div className="hero-ctas">
          <PillButton variant="kumkum" icon="arrow" onClick={() => scrollToSection('try-the-look')}>
            Try the look
          </PillButton>
          <PillButton variant="white" icon="arrow" onClick={() => scrollToSection('the-rack')}>
            Browse the rack
          </PillButton>
        </div>
      </div>

      {/* Right silk swatches & active saree info */}
      <div className="hero-right-panel">
        <div className="hero-swatches-bar">
          <button
            type="button"
            className="hero-arrow-btn"
            onClick={() => selectSilk(index - 1, true)}
            aria-label="Previous silk"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="hero-swatches" role="tablist" aria-label="Choose a hero silk">
            {HERO_SILKS.map((s, i) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={s.name}
                className={`hero-swatch ${i === index ? 'is-active' : ''}`}
                style={{ background: s.swatchBg }}
                onClick={() => selectSilk(i, true)}
              />
            ))}
          </div>

          <button
            type="button"
            className="hero-arrow-btn"
            onClick={() => selectSilk(index + 1, true)}
            aria-label="Next silk"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="hero-product-meta">
          <h2 className="hero-product-name">{currentSilk.name}</h2>
          <p className="hero-product-sub">
            {currentSilk.subtitle} &nbsp; <strong>{formatINR(currentSilk.price)}</strong>
          </p>
          <div className="hero-product-actions">
            <button
              type="button"
              className={`circle-heart-btn ${wishlisted ? 'is-active' : ''}`}
              onClick={() => toggleWishlist(currentSilk)}
              aria-label="Save to wishlist"
            >
              <Heart size={16} fill={wishlisted ? 'currentColor' : 'none'} />
            </button>
            <PillButton
              variant="white"
              icon="plus"
              added={lastAddedId === currentSilk.id}
              onClick={() => addToBag(currentSilk)}
            >
              Add to bag
            </PillButton>
          </div>
        </div>
      </div>
    </section>
  );
}
