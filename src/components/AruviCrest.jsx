import React from 'react';
import { BRAND } from '../data/brand';

// Drawn house crest, matching screenshots 01-hero and 02-logo-silk.
export default function AruviCrest({ className = '', size = 'md', stitched = false, progress = 1 }) {
  const dims =
    size === 'sm'
      ? { width: 88, height: 36 }
      : size === 'lg'
      ? { width: 290, height: 120 }
      : { width: 132, height: 54 };

  return (
    <svg
      viewBox="0 0 280 116"
      width={dims.width}
      height={dims.height}
      className={className}
      aria-label={BRAND.name}
      style={{ overflow: 'visible' }}
    >
      <defs>
        <linearGradient id="aruviGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f5d982" />
          <stop offset="50%" stopColor="#d9a63c" />
          <stop offset="100%" stopColor="#f2ce6d" />
        </linearGradient>
      </defs>

      {/* Scalloped temple cartouche */}
      <path
        d="M28,22 C65,20 108,20 140,8 C172,20 215,20 252,22 C258,40 262,50 272,58 C262,66 258,76 252,94 C215,96 172,96 140,108 C108,96 65,96 28,94 C22,76 18,66 8,58 C18,50 22,40 28,22 Z"
        fill="#8e1b2c"
        fillOpacity={stitched ? Math.max(0, (progress - 0.35) / 0.3) : 1}
        stroke="url(#aruviGold)"
        strokeWidth="3"
        strokeDasharray={stitched ? '760' : undefined}
        strokeDashoffset={stitched ? Math.max(0, 760 * (1 - Math.min(1, progress * 1.4))) : undefined}
      />

      {/* Inner gold hairline */}
      <path
        d="M36,29 C70,27 110,27 140,17 C170,27 210,27 244,29 C249,44 252,51 261,58 C252,65 249,72 244,87 C210,89 170,89 140,99 C110,89 70,89 36,87 C31,72 28,65 19,58 C28,51 31,44 36,29 Z"
        fill="none"
        stroke="url(#aruviGold)"
        strokeWidth="1.2"
        strokeOpacity={stitched ? Math.max(0, (progress - 0.45) / 0.4) : 0.75}
      />

      {/* Custom flared brand lettering */}
      <text
        x="140"
        y="74"
        textAnchor="middle"
        fill="#f7ecd4"
        opacity={stitched ? Math.max(0, (progress - 0.5) / 0.35) : 1}
        fontFamily="'Cormorant Garamond', Georgia, serif"
        fontWeight="700"
        fontSize="54"
        letterSpacing="5"
      >
        {BRAND.name.toUpperCase()}
      </text>
    </svg>
  );
}
