import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Heart, Plus } from 'lucide-react';
import { LOOKS } from '../data/sarees';
import { formatINR } from '../data/brand';
import { useShop } from '../store/shopStore';
import { SareeWomanSVG, LookPieceSVG } from '../components/DrapeArtwork';
import PillButton from '../components/PillButton';

// Pseudocode 10 & 11: Line-up of 8 women on a white floor + close-up zoom on pointed/held piece.
const LINEUP_SLOTS = [
  { offset: 0, x: 0, scale: 1.0, y: 0, z: 30, soft: false, opacity: 1 },
  { offset: -1, x: -165, scale: 0.72, y: 24, z: 20, soft: true, opacity: 0.94 },
  { offset: 1, x: 165, scale: 0.72, y: 24, z: 20, soft: true, opacity: 0.94 },
  { offset: -2, x: -290, scale: 0.5, y: 42, z: 10, soft: true, opacity: 0.7 },
  { offset: 2, x: 290, scale: 0.5, y: 42, z: 10, soft: true, opacity: 0.7 },
  { offset: -3, x: -375, scale: 0.36, y: 54, z: 5, soft: true, opacity: 0.32 },
  { offset: 3, x: 375, scale: 0.36, y: 54, z: 5, soft: true, opacity: 0.32 },
];

export default function TryTheLookSection() {
  const { addToBag, addBundleToBag, toggleWishlist, isWishlisted, lastAddedId } = useShop();
  const [activeIdx, setActiveIdx] = useState(3); // Turquoise Tide default
  const [focusedPiece, setFocusedPiece] = useState(null);
  const dragStart = useRef(null);
  const clearTimer = useRef(null);

  const currentLook = LOOKS[activeIdx];
  const rawTotal = currentLook.pieces.reduce((s, p) => s + p.price, 0);
  const bundlePrice = Math.round(rawTotal * 0.9);
  const bundleId = `bundle-${currentLook.pieces.map((i) => i.id).join('-')}`;

  const shortestOffset = (idx) => {
    const n = LOOKS.length;
    let d = ((idx - activeIdx) % n + n) % n;
    if (d > n / 2) d -= n;
    return d;
  };

  const holdPiece = (piece) => {
    clearTimeout(clearTimer.current);
    setFocusedPiece(piece);
  };

  const releasePiece = () => {
    clearTimeout(clearTimer.current);
    clearTimer.current = setTimeout(() => setFocusedPiece(null), 110);
  };

  const onPointerDown = (e) => {
    dragStart.current = e.clientX;
  };
  const onPointerUp = (e) => {
    if (dragStart.current === null) return;
    const dx = e.clientX - dragStart.current;
    dragStart.current = null;
    if (Math.abs(dx) > 40) {
      setActiveIdx((i) => (i + (dx < 0 ? 1 : -1) + LOOKS.length) % LOOKS.length);
    }
  };

  const zoomTransform = focusedPiece
    ? `scale(1.62) translate(${(0.5 - focusedPiece.focus[0]) * 180}px, ${(0.5 - focusedPiece.focus[1]) * 260}px)`
    : 'scale(1) translate(0, 0)';

  return (
    <section id="try-the-look" className="section-screen look-section">
      <div className="look-left">
        <div className="look-header">
          <div className="eyebrow">Styled head to toe</div>
          <h2 className="section-heading">
            Try the <span className="heading-shine">Look.</span>
          </h2>
          <p className="look-sub">Hold a piece to see how she wears it.</p>
        </div>

        <div
          className="look-stage"
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
        >
          {LOOKS.map((look, idx) => {
            const offset = shortestOffset(idx);
            const slot = LINEUP_SLOTS.find((s) => s.offset === offset);
            if (!slot) return null;
            const isCenter = offset === 0;
            const hideForZoom = focusedPiece && !isCenter;

            return (
              <div
                key={look.id}
                className={`look-figure ${isCenter ? 'is-center' : ''}`}
                style={{
                  transform: isCenter
                    ? `translateX(0px) translateY(0px) ${zoomTransform}`
                    : `translateX(${slot.x}px) translateY(${slot.y}px) scale(${slot.scale})`,
                  zIndex: slot.z,
                  opacity: hideForZoom ? 0.08 : slot.opacity,
                }}
                onClick={() => !isCenter && setActiveIdx(idx)}
              >
                <SareeWomanSVG
                  image={`/images/model-${[2, 6, 5, 4, 1, 3, 7, 8][idx % 8]}.png`}
                  warp={look.warp}
                  weft={look.weft}
                  zari={look.zari}
                  blouse={look.blouseColor}
                  soft={slot.soft}
                  className="look-figure__svg"
                />
              </div>
            );
          })}
        </div>

        <div className="look-controls">
          <button
            type="button"
            className="round-arrow-btn"
            onClick={() => setActiveIdx((i) => (i - 1 + LOOKS.length) % LOOKS.length)}
            aria-label="Previous look"
          >
            <ChevronLeft size={18} />
          </button>
          <div className="look-controls__label">
            <strong>{currentLook.name}</strong>
            <span>{activeIdx + 1} of {LOOKS.length}</span>
          </div>
          <button
            type="button"
            className="round-arrow-btn"
            onClick={() => setActiveIdx((i) => (i + 1) % LOOKS.length)}
            aria-label="Next look"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="look-right">
        <div className="look-pieces-grid">
          {currentLook.pieces.map((piece) => {
            const isDimmed = focusedPiece && focusedPiece.id !== piece.id;
            const isFocused = focusedPiece && focusedPiece.id === piece.id;
            return (
              <div
                key={piece.id}
                className={`look-piece ${piece.type === 'belt' ? 'look-piece--wide' : ''} ${
                  isDimmed ? 'is-dimmed' : ''
                } ${isFocused ? 'is-focused' : ''}`}
                onPointerEnter={() => holdPiece(piece)}
                onPointerLeave={releasePiece}
                onPointerDown={() => holdPiece(piece)}
                onPointerUp={releasePiece}
              >
                <div className="look-piece__art">
                  <LookPieceSVG
                    type={piece.type}
                    warp={currentLook.warp}
                    blouseColor={currentLook.blouseColor}
                    zari={currentLook.zari}
                  />
                </div>
                <div className="look-piece__meta">
                  <div className="look-piece__text">
                    <span className="look-piece__name">{piece.name}</span>
                    <span className="look-piece__price">{formatINR(piece.price)}</span>
                  </div>
                  <button
                    type="button"
                    className={`look-piece__add ${lastAddedId === piece.id ? 'is-added' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      addToBag({
                        id: piece.id,
                        name: piece.name,
                        price: piece.price,
                        warp: currentLook.warp,
                        weft: currentLook.weft,
                      });
                    }}
                    aria-label={`Add ${piece.name} to bag`}
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="look-bundle-bar">
          <div>
            <div className="look-bundle-bar__prices">
              <strong>{formatINR(bundlePrice)}</strong>
              <del>{formatINR(rawTotal)}</del>
            </div>
            <div className="look-bundle-bar__note">Six pieces, 10% less</div>
          </div>

          <div className="look-bundle-bar__actions">
            <PillButton
              variant="kumkum"
              icon="plus"
              added={lastAddedId === bundleId}
              onClick={() =>
                addBundleToBag(
                  currentLook.pieces.map((p) => ({
                    ...p,
                    warp: currentLook.warp,
                    weft: currentLook.weft,
                  })),
                  `${currentLook.name} (Full Look)`,
                  0.1
                )
              }
            >
              Add full look to bag
            </PillButton>
            <button
              type="button"
              className={`circle-heart-btn circle-heart-btn--light ${
                isWishlisted(currentLook.id) ? 'is-active' : ''
              }`}
              onClick={() =>
                toggleWishlist({
                  id: currentLook.id,
                  name: `${currentLook.name} Look`,
                  price: bundlePrice,
                  warp: currentLook.warp,
                })
              }
              aria-label="Save look to wishlist"
            >
              <Heart size={16} fill={isWishlisted(currentLook.id) ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
