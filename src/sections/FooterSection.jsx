import React, { useRef, useState } from 'react';
import { BRAND } from '../data/brand';
import { useStage } from '../engine/stage';
import { createSilkProgram, hexToRgbNorm, drawSilkFold2D } from '../engine/silkShader';

// Prompt 15: Deep maroon silk footer using the exact same silk & gold recipe as Hero.
export default function FooterSection() {
  const canvasRef = useRef(null);
  const glStateRef = useRef(null);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  useStage(canvasRef, (canvas, state, time, _dt, reducedMotion) => {
    if (!glStateRef.current) {
      const gl = canvas.getContext('webgl', { antialias: true, alpha: false });
      if (gl) {
        const prog = createSilkProgram(gl);
        if (prog) glStateRef.current = { mode: 'webgl', gl, prog };
      }
      if (!glStateRef.current) {
        glStateRef.current = { mode: '2d', ctx: canvas.getContext('2d') };
      }
    }

    const r = glStateRef.current;
    if (r.mode === 'webgl') {
      const { gl, prog } = r;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(prog.prog);
      gl.uniform1f(prog.uniforms.time, reducedMotion ? 0 : time * 0.7);
      gl.uniform2f(prog.uniforms.pointer, state.px, state.py);
      gl.uniform2f(prog.uniforms.resolution, canvas.width, canvas.height);
      gl.uniform3fv(prog.uniforms.warpA, hexToRgbNorm('#7a1020'));
      gl.uniform3fv(prog.uniforms.weftA, hexToRgbNorm('#470811'));
      gl.uniform3fv(prog.uniforms.zariA, hexToRgbNorm('#e5bc5b'));
      gl.uniform3fv(prog.uniforms.warpB, hexToRgbNorm('#7a1020'));
      gl.uniform3fv(prog.uniforms.weftB, hexToRgbNorm('#470811'));
      gl.uniform3fv(prog.uniforms.zariB, hexToRgbNorm('#e5bc5b'));
      gl.uniform1f(prog.uniforms.wipe, 0.0);
      gl.uniform1f(prog.uniforms.wipeActive, 0.0);
      gl.uniform1f(prog.uniforms.darkMode, 1.0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    } else if (r.ctx) {
      drawSilkFold2D(r.ctx, 0, 0, canvas.width, canvas.height, {
        warp: '#7a1020',
        weft: '#470811',
        zari: '#e5bc5b',
        folds: 7,
        phase: reducedMotion ? 0 : time * 0.5,
      });
    }
  });

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer id="footer" className="section-screen footer-section">
      <canvas ref={canvasRef} className="footer-canvas" />

      <div className="footer-content">
        {/* Giant gold stitched wordmark */}
        <svg viewBox="0 0 900 220" className="footer-wordmark" aria-label={BRAND.name}>
          <defs>
            <linearGradient id="footerGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f5db89" />
              <stop offset="50%" stopColor="#d4a23d" />
              <stop offset="100%" stopColor="#f0ca6a" />
            </linearGradient>
          </defs>
          <text
            x="50%"
            y="175"
            textAnchor="middle"
            fill="url(#footerGold)"
            fontFamily="'Cormorant Garamond', Georgia, serif"
            fontWeight="700"
            fontSize="210"
            letterSpacing="14"
          >
            {BRAND.name.toUpperCase()}
          </text>
        </svg>

        <div className="footer-grid">
          <div className="footer-newsletter">
            <h3>
              Woven with heritage.
              <br />
              Draped for today.
            </h3>
            <form
              className="footer-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (email.trim()) setSubscribed(true);
              }}
            >
              <input
                type="email"
                placeholder="Your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-label="Your email address"
              />
              <button type="submit">{subscribed ? 'Joined' : 'Subscribe'}</button>
            </form>
          </div>

          <div className="footer-col">
            <h4>Shop</h4>
            <button type="button" onClick={() => scrollTo('forever-saree')}>Silk sarees</button>
            <button type="button" onClick={() => scrollTo('the-rack')}>Half sarees</button>
            <button type="button" onClick={() => scrollTo('the-rack')}>Full-sleeve blouses</button>
            <button type="button" onClick={() => scrollTo('the-rack')}>Half-sleeve blouses</button>
          </div>

          <div className="footer-col">
            <h4>Explore</h4>
            <button type="button" onClick={() => scrollTo('moods')}>Our story</button>
            <button type="button" onClick={() => scrollTo('the-loom')}>Craftsmanship</button>
            <button type="button" onClick={() => scrollTo('try-the-look')}>Try the look</button>
            <button type="button" onClick={() => scrollTo('bridal')}>Bridal collection</button>
          </div>

          <div className="footer-col">
            <h4>Support</h4>
            <button type="button" onClick={() => scrollTo('hero')}>Contact us</button>
            <button type="button" onClick={() => scrollTo('hero')}>Shipping &amp; delivery</button>
            <button type="button" onClick={() => scrollTo('hero')}>Returns &amp; exchanges</button>
          </div>

          <div className="footer-col">
            <h4>Legal</h4>
            <button type="button" onClick={() => scrollTo('hero')}>Terms &amp; conditions</button>
            <button type="button" onClick={() => scrollTo('hero')}>Privacy policy</button>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              Back to top
            </button>
          </div>
        </div>

        <div className="footer-copyright">{BRAND.copyright}</div>
      </div>
    </footer>
  );
}
