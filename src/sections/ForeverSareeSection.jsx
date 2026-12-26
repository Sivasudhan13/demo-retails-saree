import React, { useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Heart } from 'lucide-react';
import { ALL_42_SAREES } from '../data/sarees';
import { formatINR } from '../data/brand';
import { useShop } from '../store/shopStore';
import { SareeWomanSVG } from '../components/DrapeArtwork';

const KINDS = ['All', 'Kanjivaram', 'Banarasi & Paithani', 'Bridal', 'Soft Silk', 'Georgette', 'Cotton'];
const COLOURS = ['All Colours', 'Red', 'Gold', 'Purple', 'Teal', 'Pink', 'Blue', 'Ivory'];
const PRICES = [
  { label: 'All Prices', min: 0, max: Infinity },
  { label: 'Under ₹15,000', min: 0, max: 14999 },
  { label: '₹15,000 – ₹30,000', min: 15000, max: 30000 },
  { label: 'Above ₹30,000', min: 30001, max: Infinity },
];

// Pseudocode 13: All 42 sarees on the rim of a great wheel, with filters that disable empty combinations.
export default function ForeverSareeSection() {
  const { addToBag, toggleWishlist, isWishlisted, lastAddedId } = useShop();
  const [kind, setKind] = useState('All');
  const [colour, setColour] = useState('All Colours');
  const [priceIdx, setPriceIdx] = useState(0);
  const [centerFloat, setCenterFloat] = useState(1);
  const dragRef = useRef(null);

  const matches = (s, k, c, pIdx) => {
    if (k !== 'All' && s.kind !== k) return false;
    if (c !== 'All Colours' && s.colour !== c) return false;
    const pr = PRICES[pIdx];
    if (s.price < pr.min || s.price > pr.max) return false;
    return true;
  };

  const filtered = useMemo(
    () => ALL_42_SAREES.filter((s) => matches(s, kind, colour, priceIdx)),
    [kind, colour, priceIdx]
  );

  const safeLen = filtered.length;
  const activeCenter = safeLen > 0 ? ((centerFloat % safeLen) + safeLen) % safeLen : 0;

  const moveBy = (delta) => {
    if (safeLen === 0) return;
    setCenterFloat((c) => c + delta);
  };

  return (
    <section
      id="forever-saree"
      className="section-screen forever-section"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') moveBy(1);
        if (e.key === 'ArrowLeft') moveBy(-1);
      }}
    >
      <div className="forever-top">
        <div className="forever-title-row">
          <div>
            <div className="eyebrow">All sarees</div>
            <h2 className="section-heading">
              Find your <span className="heading-shine">forever saree.</span>
            </h2>
          </div>

          <div className="forever-arrows">
            <button
              type="button"
              className="round-arrow-btn"
              onClick={() => moveBy(-1)}
              aria-label="Previous saree"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="round-arrow-btn"
              onClick={() => moveBy(1)}
              aria-label="Next saree"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <div className="forever-filters">
          <div className="forever-kinds" role="tablist" aria-label="Filter by saree kind">
            {KINDS.map((k) => {
              const count = ALL_42_SAREES.filter((s) => matches(s, k, colour, priceIdx)).length;
              return (
                <button
                  key={k}
                  type="button"
                  disabled={count === 0}
                  className={`filter-pill ${kind === k ? 'is-active' : ''}`}
                  onClick={() => {
                    setKind(k);
                    setCenterFloat(0);
                  }}
                >
                  {k}
                </button>
              );
            })}
          </div>

          <div className="forever-selects">
            <select
              aria-label="Filter by colour"
              className="filter-select"
              value={colour}
              onChange={(e) => {
                setColour(e.target.value);
                setCenterFloat(0);
              }}
            >
              {COLOURS.map((c) => {
                const count = ALL_42_SAREES.filter((s) => matches(s, kind, c, priceIdx)).length;
                return (
                  <option key={c} value={c} disabled={count === 0}>
                    {c}
                  </option>
                );
              })}
            </select>

            <select
              aria-label="Filter by price"
              className="filter-select"
              value={priceIdx}
              onChange={(e) => {
                setPriceIdx(Number(e.target.value));
                setCenterFloat(0);
              }}
            >
              {PRICES.map((p, idx) => {
                const count = ALL_42_SAREES.filter((s) => matches(s, kind, colour, idx)).length;
                return (
                  <option key={p.label} value={idx} disabled={count === 0}>
                    {p.label}
                  </option>
                );
              })}
            </select>
          </div>
        </div>
      </div>

      {/* Great wheel arc of cards */}
      <div
        className="forever-arc-stage"
        onWheel={(e) => {
          const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
          if (Math.abs(delta) > 1) {
            e.preventDefault();
            setCenterFloat((c) => c + delta / 220);
          }
        }}
        onPointerDown={(e) => {
          dragRef.current = { x: e.clientX, startCenter: centerFloat };
        }}
        onPointerMove={(e) => {
          if (!dragRef.current) return;
          const dx = e.clientX - dragRef.current.x;
          setCenterFloat(dragRef.current.startCenter - dx / 270);
        }}
        onPointerUp={() => {
          if (!dragRef.current) return;
          dragRef.current = null;
          setCenterFloat((c) => Math.round(c));
        }}
        onPointerCancel={() => {
          dragRef.current = null;
        }}
      >
        {filtered.map((saree, idx) => {
          // Shortest-way-round distance on the ring
          let dist = idx - activeCenter;
          if (safeLen > 3) {
            if (dist > safeLen / 2) dist -= safeLen;
            if (dist < -safeLen / 2) dist += safeLen;
          }
          if (Math.abs(dist) > 3.2) return null;

          const aside = dist * 315;
          const drop = Math.pow(Math.abs(dist), 1.8) * 26;
          const lean = dist * 7.5;
          const isCenter = Math.abs(dist) < 0.45;
          const wish = isWishlisted(saree.id);

          return (
            <article
              key={saree.id}
              className={`arc-card ${isCenter ? 'is-center' : ''}`}
              style={{
                transform: `translate3d(${aside}px, ${drop}px, 0) rotate(${lean}deg) scale(${
                  isCenter ? 1.03 : 0.94
                })`,
                zIndex: Math.round(20 - Math.abs(dist) * 4),
              }}
              onClick={() => !isCenter && moveBy(dist)}
            >
              {/* Colored silk card body */}
              <div className="arc-card__bg" style={{ background: saree.haloBg }}>
                {/* Turning mandala halo behind head */}
                <svg className="arc-card__halo" viewBox="0 0 200 200" aria-hidden="true">
                  <circle cx="100" cy="100" r="88" fill="none" stroke="rgba(255,255,255,0.42)" strokeWidth="1.5" strokeDasharray="5 5" />
                  <circle cx="100" cy="100" r="68" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" strokeDasharray="3 4" />
                  <circle cx="100" cy="100" r="46" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1.2" />
                </svg>
              </div>

              {/* Woman taller than her card */}
              <div className="arc-card__woman">
                <SareeWomanSVG
                  image={`/images/model-${[2, 7, 1, 4, 5, 6, 8][idx % 7]}.png`}
                  warp={saree.warp}
                  weft={saree.weft}
                  zari={saree.zari}
                  blouse={saree.blouse}
                  className="arc-card__svg"
                />
              </div>

              {/* Bottom zari border + info band */}
              <div className="arc-card__footer" style={{ background: saree.weft }}>
                <div className="arc-card__zari-strip" />
                <div className="arc-card__meta">
                  <div>
                    <h3 className="arc-card__name">{saree.name}</h3>
                    <div className="arc-card__price">{formatINR(saree.price)}</div>
                  </div>
                  <div className="arc-card__btns">
                    <button
                      type="button"
                      className={`arc-card__btn ${wish ? 'is-wish' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(saree);
                      }}
                      aria-label={`Wishlist ${saree.name}`}
                    >
                      <Heart size={14} fill={wish ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      type="button"
                      className={`arc-card__btn ${lastAddedId === saree.id ? 'is-added' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        addToBag(saree);
                      }}
                      aria-label={`Add ${saree.name} to bag`}
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
