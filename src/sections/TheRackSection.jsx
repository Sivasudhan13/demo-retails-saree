import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Heart, RotateCw, X } from 'lucide-react';
import { RACK_FILTERS, RACK_ITEMS } from '../data/sarees';
import { formatINR } from '../data/brand';
import { useShop } from '../store/shopStore';
import { RackGarmentSVG } from '../components/DrapeArtwork';
import PillButton from '../components/PillButton';

// Pseudocode 14: 25 pieces on a brass rail with spring-swinging physics and neighbor collisions.
export default function TheRackSection() {
  const { addToBag, toggleWishlist, isWishlisted, lastAddedId } = useShop();
  const [filterId, setFilterId] = useState('silk');
  const [selectedItem, setSelectedItem] = useState(null);
  const [side, setSide] = useState('front');
  const [selectedSize, setSelectedSize] = useState('');
  const [scrollOffset, setScrollOffset] = useState(0);

  const items = useMemo(
    () => RACK_ITEMS.filter((it) => it.tags.includes(filterId)),
    [filterId]
  );

  // Physics state per item: angle (deg) & angular velocity
  const physRef = useRef([]);
  const itemElsRef = useRef([]);
  const lastPointerX = useRef(null);
  const railRef = useRef(null);

  useEffect(() => {
    physRef.current = items.map(() => ({ angle: 0, vel: 0 }));
    setScrollOffset(0);
  }, [items]);

  // Spring physics loop while section is visible
  useEffect(() => {
    let raf;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.04);
      last = now;
      const phys = physRef.current;

      for (let i = 0; i < phys.length; i++) {
        const p = phys[i];
        // Gentle draught + spring restore
        const draught = Math.sin(now * 0.0012 + i * 0.9) * 0.6;
        const accel = -(p.angle - draught) * 28 - p.vel * 4.2;
        p.vel += accel * dt;
        p.angle += p.vel * dt;

        // Neighbor collision push
        if (i + 1 < phys.length) {
          const diff = p.angle - phys[i + 1].angle;
          if (diff > 6) {
            phys[i + 1].vel += (diff - 6) * 8 * dt;
            p.vel -= (diff - 6) * 4 * dt;
          }
        }

        const el = itemElsRef.current[i];
        if (el) {
          el.style.transform = `rotate(${p.angle.toFixed(2)}deg)`;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [items]);

  const handleRailPointerMove = (e) => {
    if (!railRef.current || selectedItem) return;
    const rect = railRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const vx = lastPointerX.current !== null ? x - lastPointerX.current : 0;
    lastPointerX.current = x;

    itemElsRef.current.forEach((el, idx) => {
      if (!el || !physRef.current[idx]) return;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const dist = Math.abs(e.clientX - cx);
      if (dist < 75) {
        const push = Math.max(-18, Math.min(18, vx * 0.85));
        physRef.current[idx].vel += push * (1 - dist / 75);
      }
    });
  };

  const openPiece = (item) => {
    setSelectedItem(item);
    setSide('front');
    setSelectedSize(item.sizes[0]);
  };

  const maxOffset = Math.max(0, items.length - 6);

  return (
    <section id="the-rack" className="section-screen rack-section">
      <div className="rack-header">
        <div className="eyebrow">The Rack</div>
        <h2 className="section-heading">
          Every silk, <span className="heading-shine">on the rail.</span>
        </h2>
        <p className="rack-sub">Brush your hand through the silks, or take one off the rail.</p>
      </div>

      {/* Brass hanging rail */}
      <div
        ref={railRef}
        className="rack-stage"
        onPointerMove={handleRailPointerMove}
        onPointerLeave={() => {
          lastPointerX.current = null;
        }}
      >
        <div className="rack-rod" />
        <div
          className="rack-items-track"
          style={{ transform: `translateX(${-scrollOffset * 140}px)` }}
        >
          {items.map((item, idx) => {
            const isDimmed = selectedItem && selectedItem.id !== item.id;
            const isTaken = selectedItem && selectedItem.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                ref={(el) => (itemElsRef.current[idx] = el)}
                className={`rack-hanger ${isDimmed ? 'is-dimmed' : ''} ${isTaken ? 'is-taken' : ''}`}
                onClick={() => openPiece(item)}
                aria-label={`${item.name}, ${formatINR(item.price)}`}
              >
                <RackGarmentSVG item={item} side="front" />
              </button>
            );
          })}
        </div>
        <div className="rack-floor-reflection" />
      </div>

      {/* Bottom category bar */}
      <div className="rack-controls">
        <button
          type="button"
          className="round-arrow-btn"
          onClick={() => setScrollOffset((o) => Math.max(0, o - 1))}
          aria-label="Slide rail left"
        >
          <ChevronLeft size={16} />
        </button>

        <div className="rack-filter-bar" role="tablist" aria-label="Filter rack pieces">
          {RACK_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filterId === f.id}
              className={`rack-filter-pill ${filterId === f.id ? 'is-active' : ''}`}
              onClick={() => setFilterId(f.id)}
            >
              <span>{f.label}</span>
              <small>{f.count}</small>
            </button>
          ))}
        </div>

        <button
          type="button"
          className="round-arrow-btn"
          onClick={() => setScrollOffset((o) => Math.min(maxOffset, o + 1))}
          aria-label="Slide rail right"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Taken-off-the-rail close-up modal */}
      {selectedItem && (
        <div className="rack-modal" role="dialog" aria-label={selectedItem.name}>
          <div className="rack-modal__card">
            <button
              type="button"
              className="rack-modal__close"
              onClick={() => setSelectedItem(null)}
              aria-label="Return to rail"
            >
              <X size={18} />
            </button>

            <div className="rack-modal__visual">
              <RackGarmentSVG item={selectedItem} side={side} />
              <button
                type="button"
                className="rack-modal__flip"
                onClick={() => setSide((s) => (s === 'front' ? 'back' : 'front'))}
              >
                <RotateCw size={14} />
                <span>View {side === 'front' ? 'back' : 'front'}</span>
              </button>
            </div>

            <div className="rack-modal__info">
              <div className="eyebrow">Off the rail</div>
              <h3 className="rack-modal__name">{selectedItem.name}</h3>
              <div className="rack-modal__price">{formatINR(selectedItem.price)}</div>

              <div className="rack-modal__sizes">
                <span>Sizes</span>
                <div className="rack-modal__size-list">
                  {selectedItem.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      className={`size-chip ${selectedSize === sz ? 'is-active' : ''}`}
                      onClick={() => setSelectedSize(sz)}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rack-modal__actions">
                <PillButton
                  variant="kumkum"
                  icon="plus"
                  added={lastAddedId === selectedItem.id}
                  onClick={() =>
                    addToBag({
                      ...selectedItem,
                      subtitle: `Size ${selectedSize}`,
                    })
                  }
                >
                  Add to bag
                </PillButton>
                <button
                  type="button"
                  className={`circle-heart-btn circle-heart-btn--light ${
                    isWishlisted(selectedItem.id) ? 'is-active' : ''
                  }`}
                  onClick={() => toggleWishlist(selectedItem)}
                  aria-label="Save to wishlist"
                >
                  <Heart size={16} fill={isWishlisted(selectedItem.id) ? 'currentColor' : 'none'} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
