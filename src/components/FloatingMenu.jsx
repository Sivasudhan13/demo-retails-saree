import React, { useEffect, useRef, useState } from 'react';
import { Heart, ShoppingBag, Menu, X } from 'lucide-react';
import { SECTIONS, BRAND } from '../data/brand';
import { useShop } from '../store/shopStore';
import AruviCrest from './AruviCrest';
import PillButton from './PillButton';

// Pseudocode 7: Floating menu that hides on scroll down, returns on scroll up,
// and slides a gold pill between active and hovered links.
export default function FloatingMenu() {
  const { bagCount, wishlist, setDrawer, setStoreOpen } = useShop();
  const [hidden, setHidden] = useState(false);
  const [activeId, setActiveId] = useState('hero');
  const [hoverId, setHoverId] = useState(null);
  const [scrollPct, setScrollPct] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 0, opacity: 0 });
  const linkRefs = useRef({});
  const lastY = useRef(0);

  // Scroll hide/show + progress thread + active section
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(docH > 0 ? Math.min(100, Math.max(0, (y / docH) * 100)) : 0);

      if (y < 80) {
        setHidden(false);
      } else if (y - lastY.current > 10) {
        setHidden(true);
      } else if (lastY.current - y > 8) {
        setHidden(false);
      }
      lastY.current = y;

      const mid = window.innerHeight * 0.45;
      for (let i = SECTIONS.length - 1; i >= 0; i--) {
        const el = document.getElementById(SECTIONS[i].id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= mid) {
            setActiveId(SECTIONS[i].id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Measure sliding gold pill
  useEffect(() => {
    const targetId = hoverId || activeId;
    const el = linkRefs.current[targetId];
    if (el) {
      setPillStyle({
        left: el.offsetLeft,
        width: el.offsetWidth,
        opacity: 1,
      });
    }
  }, [activeId, hoverId]);

  const scrollTo = (id) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <header className={`floating-nav ${hidden ? 'is-hidden' : ''}`}>
        {/* Fine gold scroll-progress thread */}
        <div className="floating-nav__thread" style={{ width: `${scrollPct}%` }} />

        <button
          type="button"
          className="floating-nav__logo"
          onClick={() => scrollTo('hero')}
          aria-label={`${BRAND.name} Home`}
        >
          <AruviCrest size="sm" />
        </button>

        <nav className="floating-nav__links" aria-label="Page sections">
          <div
            className="floating-nav__pill"
            style={{
              transform: `translateX(${pillStyle.left}px)`,
              width: `${pillStyle.width}px`,
              opacity: pillStyle.opacity,
            }}
          />
          {SECTIONS.map((sec) => {
            const isActive = (hoverId || activeId) === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                ref={(node) => (linkRefs.current[sec.id] = node)}
                className={`floating-nav__link ${isActive ? 'is-active' : ''}`}
                onMouseEnter={() => setHoverId(sec.id)}
                onMouseLeave={() => setHoverId(null)}
                onClick={() => scrollTo(sec.id)}
              >
                {sec.label}
              </button>
            );
          })}
        </nav>

        <div className="floating-nav__actions">
          <button
            type="button"
            className="floating-nav__icon-btn"
            onClick={() => setDrawer('wishlist')}
            aria-label={`Wishlist (${wishlist.length})`}
          >
            <Heart size={16} />
            {wishlist.length > 0 && <span className="nav-badge">{wishlist.length}</span>}
          </button>

          <button
            type="button"
            className="floating-nav__icon-btn"
            onClick={() => setDrawer('bag')}
            aria-label={`Shopping bag (${bagCount})`}
          >
            <ShoppingBag size={16} />
            {bagCount > 0 && <span className="nav-badge">{bagCount}</span>}
          </button>

          <div className="floating-nav__visit-desktop">
            <PillButton variant="kumkum" icon="arrow" onClick={() => setStoreOpen(true)}>
              Visit the Store
            </PillButton>
          </div>

          <button
            type="button"
            className="floating-nav__icon-btn floating-nav__menu-btn"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Open navigation menu"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {/* Mobile full-list drawer */}
      {mobileOpen && (
        <div className="mobile-menu-sheet" role="dialog" aria-label="Navigation">
          <div className="mobile-menu-sheet__inner">
            {SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                className={`mobile-menu-sheet__link ${activeId === sec.id ? 'is-active' : ''}`}
                onClick={() => scrollTo(sec.id)}
              >
                {sec.label}
              </button>
            ))}
            <div className="mobile-menu-sheet__cta">
              <PillButton
                variant="kumkum"
                icon="arrow"
                onClick={() => {
                  setMobileOpen(false);
                  setStoreOpen(true);
                }}
              >
                Visit the Store
              </PillButton>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
