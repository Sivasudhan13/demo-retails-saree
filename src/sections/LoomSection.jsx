import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { LOOM_SILKS } from '../data/sarees';
import { formatINR } from '../data/brand';
import { useShop } from '../store/shopStore';
import { useStage } from '../engine/stage';
import PillButton from '../components/PillButton';

// Pseudocode 17: Wooden handloom where every woven row remembers which silk made its border, body, and pallu.
const ROW_COUNT = 54;

export default function LoomSection() {
  const { addBundleToBag, lastAddedId } = useShop();
  const [borderSilk, setBorderSilk] = useState(LOOM_SILKS[0]);
  const [bodySilk, setBodySilk] = useState(LOOM_SILKS[3]);
  const [palluSilk, setPalluSilk] = useState(null);
  const [finished, setFinished] = useState(false);

  const canvasRef = useRef(null);
  const shuttleXRef = useRef(0.15);
  const shuttleDirRef = useRef(1);
  const rowsRef = useRef(
    Array.from({ length: ROW_COUNT }, () => ({
      border: LOOM_SILKS[0],
      body: LOOM_SILKS[3],
      pallu: LOOM_SILKS[8],
    }))
  );

  // Throw shuttle & advance cloth rows whenever pointer moves or silks change
  const throwShuttle = () => {
    shuttleDirRef.current *= -1;
    rowsRef.current.unshift({
      border: borderSilk || LOOM_SILKS[0],
      body: bodySilk || borderSilk || LOOM_SILKS[3],
      pallu: palluSilk || LOOM_SILKS[8],
    });
    rowsRef.current.pop();
  };

  useEffect(() => {
    if (borderSilk && bodySilk && palluSilk) {
      // Weave rapidly to complete the pallu, then lift finished saree off the loom
      let count = 0;
      const timer = setInterval(() => {
        throwShuttle();
        count++;
        if (count >= 14) {
          clearInterval(timer);
          setFinished(true);
        }
      }, 65);
      return () => clearInterval(timer);
    } else {
      setFinished(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [borderSilk, bodySilk, palluSilk]);

  useStage(
    canvasRef,
    (canvas, state, _time, dt, reducedMotion) => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Animate shuttle gliding across
      const targetShuttle = shuttleDirRef.current > 0 ? 0.86 : 0.14;
      shuttleXRef.current += (targetShuttle - shuttleXRef.current) * Math.min(1, dt * 8);

      const beamY = h * 0.45;
      const loomLeft = w * 0.14;
      const loomRight = w * 0.86;
      const loomW = loomRight - loomLeft;
      const backLeft = w * 0.28;
      const backRight = w * 0.72;
      const backY = h * 0.14;

      // Soft studio floor shadow under loom
      const floorGrad = ctx.createRadialGradient(w * 0.5, h * 0.94, 20, w * 0.5, h * 0.94, loomW * 0.58);
      floorGrad.addColorStop(0, 'rgba(30, 18, 10, 0.18)');
      floorGrad.addColorStop(1, 'rgba(30, 18, 10, 0)');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, h * 0.8, w, h * 0.2);

      // Perspective side teakwood rails connecting back beam to front breast-beam
      const drawWoodBeam = (x1, y1, x2, y2, thickness) => {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.lineTo(x2, y2 + thickness);
        ctx.lineTo(x1, y1 + thickness);
        ctx.closePath();
        const g = ctx.createLinearGradient(x1, y1, x2, y2 + thickness);
        g.addColorStop(0, '#5e3518');
        g.addColorStop(0.5, '#a66838');
        g.addColorStop(1, '#6e3f1c');
        ctx.fillStyle = g;
        ctx.fill();
        ctx.restore();
      };
      drawWoodBeam(backLeft, backY, loomLeft, beamY, 12);
      drawWoodBeam(backRight, backY, loomRight, beamY, 12);

      // Warp threads running in 3D perspective from back beam to weaving edge
      for (let i = 0; i <= 64; i++) {
        const u = i / 64;
        const xTop = backLeft + u * (backRight - backLeft);
        const xBot = loomLeft + u * loomW;
        ctx.beginPath();
        ctx.moveTo(xTop, backY);
        ctx.lineTo(xBot, beamY);
        const isBorder = i < 8 || i > 56;
        ctx.strokeStyle = isBorder ? (borderSilk?.zari || '#d4a23f') : (bodySilk?.warp || '#8e1b2c');
        ctx.lineWidth = isBorder ? 1.4 : 1.0;
        ctx.globalAlpha = 0.68;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Overhead wooden castle & heddle harness
      const castleGrad = ctx.createLinearGradient(0, h * 0.04, 0, h * 0.14);
      castleGrad.addColorStop(0, '#7a4722');
      castleGrad.addColorStop(0.5, '#b87a46');
      castleGrad.addColorStop(1, '#542f14');
      ctx.fillStyle = castleGrad;
      ctx.fillRect(w * 0.22, h * 0.05, w * 0.56, 14);
      ctx.fillRect(backLeft - 8, backY - 6, backRight - backLeft + 16, 14);

      // Fine vertical bamboo reed comb (achu)
      ctx.strokeStyle = 'rgba(170, 128, 72, 0.45)';
      ctx.lineWidth = 1;
      for (let rx = loomLeft + 18; rx < loomRight - 18; rx += 6) {
        ctx.beginPath();
        ctx.moveTo(rx, beamY - 56);
        ctx.lineTo(rx, beamY - 8);
        ctx.stroke();
      }
      // Reed frame bar
      ctx.fillStyle = '#8a5229';
      ctx.fillRect(loomLeft + 10, beamY - 60, loomW - 20, 7);

      // Vertical carved teakwood uprights + brass corner brackets
      const postGrad = ctx.createLinearGradient(loomLeft - 18, 0, loomLeft + 2, 0);
      postGrad.addColorStop(0, '#593115');
      postGrad.addColorStop(0.5, '#b87a46');
      postGrad.addColorStop(1, '#633818');
      ctx.fillStyle = postGrad;
      ctx.fillRect(loomLeft - 18, h * 0.04, 18, h * 0.92);
      ctx.fillRect(loomRight, h * 0.04, 18, h * 0.92);

      // Front breast-beam (rounded teak)
      const woodGrad = ctx.createLinearGradient(0, beamY - 14, 0, beamY + 14);
      woodGrad.addColorStop(0, '#784520');
      woodGrad.addColorStop(0.35, '#d1925a');
      woodGrad.addColorStop(0.75, '#995b2d');
      woodGrad.addColorStop(1, '#4f2b11');
      ctx.fillStyle = woodGrad;
      ctx.fillRect(loomLeft - 24, beamY - 11, loomW + 48, 22);

      // Brass joinery caps
      ctx.fillStyle = '#d4a23f';
      ctx.fillRect(loomLeft - 20, beamY - 13, 10, 26);
      ctx.fillRect(loomRight + 10, beamY - 13, 10, 26);

      // Boat shuttle (naada) with brass tips & trailing silk thread
      const sx = loomLeft + shuttleXRef.current * loomW;
      ctx.beginPath();
      ctx.moveTo(loomLeft + 20, beamY - 20);
      ctx.lineTo(sx, beamY - 22);
      ctx.strokeStyle = bodySilk?.zari || '#e8c160';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.save();
      ctx.translate(sx, beamY - 22);
      const shutGrad = ctx.createLinearGradient(-38, -10, 38, 10);
      shutGrad.addColorStop(0, '#593215');
      shutGrad.addColorStop(0.5, '#b8763e');
      shutGrad.addColorStop(1, '#593215');
      ctx.fillStyle = shutGrad;
      ctx.beginPath();
      ctx.moveTo(-38, 0);
      ctx.quadraticCurveTo(0, -13, 38, 0);
      ctx.quadraticCurveTo(0, 13, -38, 0);
      ctx.fill();
      // Wound silk pirn inside shuttle
      ctx.fillStyle = bodySilk?.warp || '#f5e4bc';
      ctx.fillRect(-14, -4, 28, 8);
      ctx.restore();

      // Woven cloth hanging down over front breast-beam (each row remembers its own silks!)
      const clothH = h * 0.51;
      const rowH = clothH / ROW_COUNT;
      const borderW = loomW * 0.135;

      rowsRef.current.forEach((row, idx) => {
        const y = beamY + 10 + idx * rowH;
        const sway = reducedMotion ? 0 : Math.sin(idx * 0.15 + state.px * 4) * 2.2;
        const x = loomLeft + sway;

        // Left & right zari borders with korvai temple edge
        ctx.fillStyle = row.border.zari || '#e8c160';
        ctx.fillRect(x, y, borderW, rowH + 0.8);
        ctx.fillRect(x + loomW - borderW, y, borderW, rowH + 0.8);

        if (idx % 2 === 0) {
          ctx.fillStyle = row.border.warp || '#8e1b2c';
          ctx.fillRect(x + borderW - 4, y, 4, rowH);
          ctx.fillRect(x + loomW - borderW, y, 4, rowH);
        }

        // Body vs Pallu transition along the cloth
        const isPalluBand = idx > ROW_COUNT * 0.62;
        const activeRowSilk = isPalluBand ? row.pallu : row.body;
        ctx.fillStyle = idx % 2 === 0 ? activeRowSilk.warp : activeRowSilk.weft;
        ctx.fillRect(x + borderW, y, loomW - borderW * 2, rowH + 0.8);

        // Subtle cloth fold highlight in the middle
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fillRect(x + loomW * 0.35, y, loomW * 0.14, rowH + 0.8);
        ctx.fillStyle = 'rgba(0,0,0,0.09)';
        ctx.fillRect(x + loomW * 0.52, y, loomW * 0.12, rowH + 0.8);

        // Gold buttis in pallu band
        if (isPalluBand && idx % 6 === 0) {
          ctx.fillStyle = '#f2cd72';
          for (let bx = x + borderW + 24; bx < x + loomW - borderW - 16; bx += 40) {
            ctx.beginPath();
            ctx.arc(bx, y + rowH * 0.5, 3.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      });
    },
    [borderSilk, bodySilk, palluSilk]
  );

  const pickSilk = (silk) => {
    if (!borderSilk) {
      setBorderSilk(silk);
    } else if (!bodySilk) {
      setBodySilk(silk);
    } else if (!palluSilk) {
      setPalluSilk(silk);
    } else {
      setPalluSilk(silk);
    }
    throwShuttle();
  };

  const chosenList = [borderSilk, bodySilk, palluSilk].filter(Boolean);
  const rawTotal = chosenList.reduce((s, x) => s + x.price, 0);
  const discountedTotal = Math.round(rawTotal * 0.9);
  const bundleId = `bundle-${chosenList.map((i) => i.id).join('-')}`;

  const promptLabel = !borderSilk
    ? 'Pick a silk for the border'
    : !bodySilk
    ? 'Now a silk for the body'
    : !palluSilk
    ? 'Now a silk for the pallu'
    : 'Your woven saree is ready';

  return (
    <section
      id="the-loom"
      className="section-screen loom-section"
      onPointerMove={() => {
        if (Math.random() < 0.08) throwShuttle();
      }}
    >
      <div className="loom-left">
        <div className="eyebrow">Weave your own</div>
        <h2 className="section-heading">
          Three silks, <span className="heading-shine">one weave.</span>
        </h2>
        <p className="loom-sub">
          Move across the loom to throw the shuttle. Choose any three silks and take them home at
          10% off.
        </p>

        <div className="loom-slots">
          {[
            { label: 'Border', silk: borderSilk, clear: () => setBorderSilk(null) },
            { label: 'Body', silk: bodySilk, clear: () => setBodySilk(null) },
            { label: 'Pallu', silk: palluSilk, clear: () => setPalluSilk(null) },
          ].map((slot) => (
            <div key={slot.label} className="loom-slot">
              <span
                className="loom-slot__dot"
                style={{
                  background: slot.silk ? slot.silk.warp : 'transparent',
                  borderColor: slot.silk ? slot.silk.zari : '#d9d3cb',
                }}
              />
              <span className="loom-slot__label">{slot.label}</span>
              <span className="loom-slot__value">
                {slot.silk ? slot.silk.name : 'Waiting for a silk'}
              </span>
              {slot.silk && (
                <button
                  type="button"
                  className="loom-slot__clear"
                  onClick={() => {
                    slot.clear();
                    setFinished(false);
                  }}
                  aria-label={`Clear ${slot.label} silk`}
                >
                  <X size={13} />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="loom-picker">
          <div className="loom-picker__title">{promptLabel}</div>
          <div className="loom-swatches">
            {LOOM_SILKS.map((silk) => {
              const badge =
                borderSilk?.id === silk.id
                  ? '1'
                  : bodySilk?.id === silk.id
                  ? '2'
                  : palluSilk?.id === silk.id
                  ? '3'
                  : null;
              return (
                <button
                  key={silk.id}
                  type="button"
                  className={`loom-swatch ${badge ? 'is-picked' : ''}`}
                  style={{ background: `linear-gradient(135deg, ${silk.warp}, ${silk.weft})` }}
                  onClick={() => pickSilk(silk)}
                  aria-label={`Choose ${silk.name}`}
                  title={silk.name}
                >
                  {badge && <span className="loom-swatch__badge">{badge}</span>}
                </button>
              );
            })}
          </div>
        </div>

        <div className="loom-total-bar">
          <div>
            <strong>{formatINR(discountedTotal)}</strong>
            {rawTotal > 0 && <del>{formatINR(rawTotal)}</del>}
            <span className="loom-total-bar__note">
              {chosenList.length < 3
                ? `${3 - chosenList.length} more to weave`
                : '10% woven bundle applied'}
            </span>
          </div>

          {finished && (
            <div className="loom-total-bar__actions">
              <PillButton
                variant="kumkum"
                icon="plus"
                added={lastAddedId === bundleId}
                onClick={() =>
                  addBundleToBag(chosenList, 'Custom Handwoven Three-Silk Saree', 0.1)
                }
              >
                Add all three to bag
              </PillButton>
              <button
                type="button"
                className="loom-reset-btn"
                onClick={() => {
                  setBorderSilk(null);
                  setBodySilk(null);
                  setPalluSilk(null);
                  setFinished(false);
                }}
              >
                Weave another
              </button>
            </div>
          )}
        </div>
      </div>

      <div className={`loom-right ${finished ? 'is-finished' : ''}`}>
        <canvas ref={canvasRef} className="loom-canvas" />
      </div>
    </section>
  );
}
