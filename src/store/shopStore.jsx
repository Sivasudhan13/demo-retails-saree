import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';

const ShopContext = createContext(null);

export function ShopProvider({ children }) {
  const [bag, setBag] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [drawer, setDrawer] = useState(null); // 'bag' | 'wishlist' | null
  const [storeOpen, setStoreOpen] = useState(false);
  const [lastAddedId, setLastAddedId] = useState(null);

  const addToBag = useCallback((item) => {
    setBag((prev) => {
      const idx = prev.findIndex((x) => x.id === item.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [...prev, { ...item, qty: 1 }];
    });
    setLastAddedId(item.id);
    setTimeout(() => {
      setLastAddedId((curr) => (curr === item.id ? null : curr));
    }, 1200);
  }, []);

  const addBundleToBag = useCallback((items, bundleTitle, discountRate = 0.1) => {
    const rawTotal = items.reduce((s, it) => s + it.price, 0);
    const discountedPrice = Math.round(rawTotal * (1 - discountRate));
    const bundleId = `bundle-${items.map((i) => i.id).join('-')}`;
    addToBag({
      id: bundleId,
      name: bundleTitle,
      price: discountedPrice,
      originalPrice: rawTotal,
      warp: items[0]?.warp || '#8e1b2c',
      weft: items[0]?.weft || '#540d18',
      subtitle: `${items.length} pieces · 10% off`,
    });
  }, [addToBag]);

  const updateBagQty = useCallback((id, delta) => {
    setBag((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  }, []);

  const removeFromBag = useCallback((id) => {
    setBag((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toggleWishlist = useCallback((item) => {
    setWishlist((prev) => {
      const exists = prev.some((x) => x.id === item.id);
      if (exists) return prev.filter((x) => x.id !== item.id);
      return [...prev, item];
    });
  }, []);

  const isWishlisted = useCallback(
    (id) => wishlist.some((x) => x.id === id),
    [wishlist]
  );

  const bagCount = useMemo(() => bag.reduce((s, i) => s + i.qty, 0), [bag]);
  const bagTotal = useMemo(() => bag.reduce((s, i) => s + i.price * i.qty, 0), [bag]);

  const value = {
    bag,
    wishlist,
    drawer,
    setDrawer,
    storeOpen,
    setStoreOpen,
    lastAddedId,
    addToBag,
    addBundleToBag,
    updateBagQty,
    removeFromBag,
    toggleWishlist,
    isWishlisted,
    bagCount,
    bagTotal,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error('useShop must be used inside ShopProvider');
  return ctx;
}
