import React from 'react';
import { X, Plus, Minus, Trash2, MapPin, Clock, Phone } from 'lucide-react';
import { useShop } from '../store/shopStore';
import { formatINR, BRAND } from '../data/brand';
import PillButton from './PillButton';

// Pseudocode 19: One shared bag and wishlist drawer + Store Visit dialog.
export default function ShopDrawers() {
  const {
    bag,
    wishlist,
    drawer,
    setDrawer,
    storeOpen,
    setStoreOpen,
    updateBagQty,
    removeFromBag,
    addToBag,
    toggleWishlist,
    bagTotal,
  } = useShop();

  return (
    <>
      {drawer && (
        <div className="drawer-backdrop" onClick={() => setDrawer(null)}>
          <aside
            className="shop-drawer"
            role="dialog"
            aria-label={drawer === 'bag' ? 'Shopping Bag' : 'Wishlist'}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="shop-drawer__header">
              <h3>{drawer === 'bag' ? 'Your Bag' : 'Your Wishlist'}</h3>
              <button type="button" onClick={() => setDrawer(null)} aria-label="Close drawer">
                <X size={20} />
              </button>
            </div>

            {drawer === 'bag' ? (
              <>
                <div className="shop-drawer__body">
                  {bag.length === 0 ? (
                    <p className="shop-drawer__empty">
                      Your bag is empty. Explore any silk on the page to add it here.
                    </p>
                  ) : (
                    bag.map((item) => (
                      <div key={item.id} className="drawer-item">
                        <div
                          className="drawer-item__swatch"
                          style={{
                            background: `linear-gradient(135deg, ${item.warp || '#8e1b2c'}, ${
                              item.weft || '#4a147c'
                            })`,
                          }}
                        />
                        <div className="drawer-item__info">
                          <div className="drawer-item__name">{item.name}</div>
                          {item.subtitle && (
                            <div className="drawer-item__sub">{item.subtitle}</div>
                          )}
                          <div className="drawer-item__price">{formatINR(item.price)}</div>
                          <div className="drawer-item__qty">
                            <button
                              type="button"
                              onClick={() => updateBagQty(item.id, -1)}
                              aria-label="Decrease quantity"
                            >
                              <Minus size={12} />
                            </button>
                            <span>{item.qty}</span>
                            <button
                              type="button"
                              onClick={() => updateBagQty(item.id, 1)}
                              aria-label="Increase quantity"
                            >
                              <Plus size={12} />
                            </button>
                            <button
                              type="button"
                              className="drawer-item__del"
                              onClick={() => removeFromBag(item.id)}
                              aria-label="Remove item"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div className="shop-drawer__footer">
                  <div className="shop-drawer__total">
                    <span>Total</span>
                    <strong>{formatINR(bagTotal)}</strong>
                  </div>
                  <p className="shop-drawer__demo">
                    This is a demo showcase: nothing is saved and no payment is processed.
                  </p>
                </div>
              </>
            ) : (
              <div className="shop-drawer__body">
                {wishlist.length === 0 ? (
                  <p className="shop-drawer__empty">
                    No saved silks yet. Tap the heart on any saree to keep it here.
                  </p>
                ) : (
                  wishlist.map((item) => (
                    <div key={item.id} className="drawer-item">
                      <div
                        className="drawer-item__swatch"
                        style={{
                          background: `linear-gradient(135deg, ${item.warp || '#8e1b2c'}, ${
                            item.weft || '#4a147c'
                          })`,
                        }}
                      />
                      <div className="drawer-item__info">
                        <div className="drawer-item__name">{item.name}</div>
                        <div className="drawer-item__price">{formatINR(item.price)}</div>
                        <div className="drawer-item__wish-actions">
                          <PillButton
                            variant="kumkum"
                            icon="plus"
                            onClick={() => addToBag(item)}
                          >
                            Move to bag
                          </PillButton>
                          <button
                            type="button"
                            className="drawer-item__del"
                            onClick={() => toggleWishlist(item)}
                            aria-label="Remove from wishlist"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </aside>
        </div>
      )}

      {storeOpen && (
        <div className="drawer-backdrop" onClick={() => setStoreOpen(false)}>
          <div
            className="store-modal"
            role="dialog"
            aria-label={`Visit the ${BRAND.name} Store`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="store-modal__close"
              onClick={() => setStoreOpen(false)}
              aria-label="Close"
            >
              <X size={18} />
            </button>
            <div className="eyebrow">Kanchipuram Flagship · Estd 1952</div>
            <h3>Visit the {BRAND.name} House</h3>
            <p className="store-modal__lead">
              Step into our heritage weaving courtyard in Kanchipuram to feel the weight of pure
              mulberry and silver-core zari in person.
            </p>
            <div className="store-modal__details">
              <div>
                <MapPin size={16} />
                <span>42 Gandhi Road, Pillaiyarpalayam, Kanchipuram 631501</span>
              </div>
              <div>
                <Clock size={16} />
                <span>Monday – Sunday · 10:00 AM – 8:30 PM</span>
              </div>
              <div>
                <Phone size={16} />
                <span>+91 44 2722 1952 (Demo Storefront)</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
