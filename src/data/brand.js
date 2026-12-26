export const BRAND = {
  name: 'ARUVI',
  estd: '1952',
  city: 'Kanchipuram',
  tagline: 'A saree website where everything behaves like cloth.',
  copyright: '© 2026 ARUVI, Kanchipuram. Estd 1952. Demo brand.',
};

export const COLORS = {
  ink: '#15110d',
  muted: '#6f685f',
  oldGold: '#b8862f',
  lightGold: '#e2b65c',
  kumkum: '#8e1b2c',
  kumkumDark: '#68111f',
  paper: '#ffffff',
  darkRoom: '#120b09',
};

export const SECTIONS = [
  { id: 'hero', label: 'Home' },
  { id: 'moods', label: 'Moods' },
  { id: 'try-the-look', label: 'Try the Look' },
  { id: 'the-muse', label: 'The Muse' },
  { id: 'forever-saree', label: 'All Sarees' },
  { id: 'the-rack', label: 'The Rack' },
  { id: 'silk-in-motion', label: 'Reels' },
  { id: 'bridal', label: 'Bridal' },
  { id: 'the-loom', label: 'The Loom' },
];

export const RIBBON_ITEMS = [
  { tag: 'TRY THE LOOK', text: 'Eight Kanjivaram looks, styled head to toe' },
  { tag: 'ALL SAREES', text: 'Every drape in one endless row' },
  { tag: 'PURE ZARI', text: 'Silver-core zari woven into every temple border' },
  { tag: 'THE RACK', text: 'Browse the full rail of silks' },
  { tag: 'THE MUSE REELS', text: 'Five drapes, filmed the way they are lived in' },
  { tag: 'BRIDAL', text: 'Heirloom bridal silks for the day that matters' },
  { tag: 'THE LOOMS', text: 'Handwoven in Kanchipuram, one saree at a time' },
];

export function formatINR(amount) {
  return '₹' + Math.round(amount).toLocaleString('en-IN');
}
