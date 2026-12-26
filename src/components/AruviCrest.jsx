import React from 'react';

// Drawn ARUVI house crest (not typed text), matching screenshots 01-hero and 02-logo-silk.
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
      aria-label="ARUVI"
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

      {/* Custom flared ARUVI lettering */}
      <g
        fill="#f7ecd4"
        opacity={stitched ? Math.max(0, (progress - 0.5) / 0.35) : 1}
        transform="translate(0, 2)"
      >
        {/* A */}
        <path d="M52,75 L66,35 L73,35 L88,75 L80,75 L76,63 L63,63 L59,75 Z M65,57 L74,57 L69.5,43 Z" />
        {/* R */}
        <path d="M95,75 L95,35 L113,35 C122,35 127,40 127,47 C127,53 123,57 117,59 L129,75 L120,75 L110,60 L103,60 L103,75 Z M103,54 L112,54 C117,54 119,51 119,47.5 C119,43.5 117,41 112,41 L103,41 Z" />
        {/* U */}
        <path d="M137,35 L145,35 L145,59 C145,66 149,69 155,69 C161,69 165,66 165,59 L165,35 L173,35 L173,59 C173,70 166,76 155,76 C144,76 137,70 137,59 Z" />
        {/* V */}
        <path d="M181,35 L190,35 L201,66 L212,35 L220,35 L205,75 L197,75 Z" />
        {/* I */}
        <path d="M225,35 L234,35 L234,75 L225,75 Z" />
      </g>
    </svg>
  );
}
