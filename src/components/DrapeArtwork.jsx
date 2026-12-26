import React, { useId, useState } from 'react';

// Full-length woman draped in a silk saree, studio-lit and cut out cleanly.
// Uses real generated studio portraits (transparent PNGs) when available, with SVG fallback.
export function SareeWomanSVG({
  image,
  hueRotate = 0,
  warp = '#b3126b',
  weft = '#4a147c',
  zari = '#e5bc5b',
  blouse = '#331454',
  skin = '#d69d76',
  pose = 'hero',
  soft = false,
  className = '',
  style = {},
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const uid = useId().replace(/:/g, '');
  const gradSilk = `silk-${uid}`;
  const gradZari = `zari-${uid}`;
  const gradSkin = `skin-${uid}`;

  if (image && !imgFailed) {
    const filters = [];
    if (soft) filters.push('blur(2.5px) saturate(0.88)');
    if (hueRotate) filters.push(`hue-rotate(${hueRotate}deg)`);
    return (
      <img
        src={image}
        alt=""
        aria-hidden="true"
        draggable={false}
        onError={() => setImgFailed(true)}
        className={className}
        style={{
          objectFit: 'contain',
          objectPosition: 'center bottom',
          userSelect: 'none',
          filter: filters.length ? filters.join(' ') : undefined,
          ...style,
        }}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 260 560"
      className={className}
      style={{
        overflow: 'visible',
        filter: soft ? 'blur(2.5px) saturate(0.88)' : undefined,
        ...style,
      }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradSilk} x1="0%" y1="0%" x2="100%" y2="85%">
          <stop offset="0%" stopColor={warp} />
          <stop offset="48%" stopColor={weft} />
          <stop offset="100%" stopColor={warp} />
        </linearGradient>
        <linearGradient id={gradZari} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fae08c" />
          <stop offset="45%" stopColor={zari} />
          <stop offset="100%" stopColor="#a8761c" />
        </linearGradient>
        <linearGradient id={gradSkin} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={skin} />
          <stop offset="100%" stopColor="#b57a55" />
        </linearGradient>
      </defs>

      {/* Subtle floor shadow */}
      <ellipse cx="130" cy="548" rx="68" ry="10" fill="rgba(18,11,9,0.22)" />

      {/* Hair behind shoulders */}
      <path
        d="M98,64 C88,88 86,132 90,175 C94,195 102,202 108,195 L155,195 C163,200 168,185 168,155 C168,115 162,82 152,64 Z"
        fill="#1e1614"
      />

      {/* Neck & shoulders */}
      <path d="M118,96 L142,96 L146,125 L114,125 Z" fill={`url(#${gradSkin})`} />
      <path d="M88,136 C96,124 114,120 130,120 C146,120 164,124 172,136 L166,188 L94,188 Z" fill={blouse} />

      {/* Blouse sleeves */}
      <path d="M88,136 C78,144 74,162 76,178 L94,180 L98,145 Z" fill={blouse} />
      <path d="M172,136 C182,144 186,162 184,178 L166,180 L162,145 Z" fill={blouse} />
      {/* Zari sleeve cuffs */}
      <path d="M76,173 L94,175 L94,181 L76,179 Z" fill={`url(#${gradZari})`} />
      <path d="M184,173 L166,175 L166,181 L184,179 Z" fill={`url(#${gradZari})`} />

      {/* Left arm (viewer's left) */}
      <path d="M78,179 C73,210 74,250 86,282 C90,290 96,286 96,278 C92,248 91,212 93,180 Z" fill={`url(#${gradSkin})`} />
      {/* Right arm resting near waist/pallu */}
      <path d="M182,179 C188,210 190,245 178,278 C174,288 166,284 168,274 C174,246 173,212 167,180 Z" fill={`url(#${gradSkin})`} />

      {/* Gold bangles on wrists */}
      <rect x="81" y="264" width="13" height="8" rx="2" fill={`url(#${gradZari})`} />
      <rect x="169" y="260" width="13" height="8" rx="2" fill={`url(#${gradZari})`} />

      {/* Lower saree skirt & pleated drape */}
      <path
        d="M95,222 C82,295 72,425 70,538 C100,545 158,545 190,538 C186,425 176,295 165,222 Z"
        fill={`url(#${gradSilk})`}
      />

      {/* Center vertical pleats */}
      <path d="M116,232 L110,538 L122,540 L125,232 Z" fill={weft} opacity="0.55" />
      <path d="M128,232 L126,540 L138,540 L136,232 Z" fill={warp} opacity="0.45" />
      <path d="M140,232 L143,539 L154,537 L148,232 Z" fill={weft} opacity="0.5" />

      {/* Bottom zari hem */}
      <path d="M71,488 C102,494 158,494 189,488 L190,538 C158,545 100,545 70,538 Z" fill={`url(#${gradZari})`} opacity="0.92" />
      <path d="M71,500 C102,506 158,506 189,500" stroke={weft} strokeWidth="2.2" fill="none" opacity="0.65" />

      {/* Diagonal pallu across torso & cascading over left shoulder (viewer's right) */}
      <path
        d="M92,235 C115,205 142,165 158,125 L175,132 C188,215 196,355 202,495 C182,504 162,500 152,486 C145,390 138,295 92,235 Z"
        fill={`url(#${gradSilk})`}
      />
      {/* Rich zari border along pallu edge */}
      <path
        d="M92,235 C115,205 142,165 158,125 L168,129 C152,170 125,212 101,244 Z"
        fill={`url(#${gradZari})`}
      />
      {/* Grand pallu end panel */}
      <path
        d="M150,415 C168,420 185,418 198,412 L202,495 C182,504 162,500 152,486 Z"
        fill={`url(#${gradZari})`}
        opacity="0.94"
      />

      {/* Woven gold buttis on saree */}
      {[
        [105, 310], [142, 330], [118, 385], [160, 290], [135, 445], [96, 425], [168, 360],
      ].map(([bx, by], idx) => (
        <circle key={idx} cx={bx} cy={by} r="3.2" fill={`url(#${gradZari})`} opacity="0.82" />
      ))}

      {/* Waist oddiyanam belt */}
      <path
        d="M94,220 C115,228 145,228 166,220 L165,229 C145,237 115,237 95,229 Z"
        fill={`url(#${gradZari})`}
      />

      {/* Temple choker necklace */}
      <path
        d="M112,118 C122,130 138,130 148,118"
        fill="none"
        stroke={`url(#${gradZari})`}
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <circle cx="130" cy="128" r="4" fill="#8e1b2c" stroke={zari} strokeWidth="1.5" />

      {/* Face & head */}
      <ellipse cx="130" cy="70" rx="23" ry="29" fill={`url(#${gradSkin})`} />
      {/* Hair crown & parting */}
      <path
        d="M106,66 C106,40 120,34 130,34 C140,34 154,40 154,66 C148,50 138,46 130,49 C122,46 112,50 106,66 Z"
        fill="#1b1311"
      />
      {/* Jasmine gajra / hair ornament for bridal or hero */}
      {pose === 'bridal' && (
        <path d="M104,54 C112,38 148,38 156,54" fill="none" stroke="#fff7e2" strokeWidth="5" strokeDasharray="4 3" strokeLinecap="round" />
      )}
      {/* Bindi */}
      <circle cx="130" cy="60" r="2.2" fill="#8e1b2c" />
      {/* Eyes & smile */}
      <path d="M117,67 Q121,64 125,67" stroke="#241612" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M135,67 Q139,64 143,67" stroke="#241612" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M123,81 Q130,86 137,81" stroke="#8e2c2c" strokeWidth="2" fill="none" strokeLinecap="round" />

      {/* Gold Jhumka earrings */}
      <circle cx="105" cy="77" r="3" fill={`url(#${gradZari})`} />
      <path d="M102,80 L108,80 L110,89 L100,89 Z" fill={`url(#${gradZari})`} />
      <circle cx="155" cy="77" r="3" fill={`url(#${gradZari})`} />
      <path d="M152,80 L158,80 L160,89 L150,89 Z" fill={`url(#${gradZari})`} />
    </svg>
  );
}

// Individual piece illustration for Try the Look
export function LookPieceSVG({ type, warp = '#0a7d84', blouseColor = '#e2736d', zari = '#e8c160' }) {
  if (type === 'saree') {
    return (
      <svg viewBox="0 0 120 110" className="w-full h-full">
        <path d="M18,14 L88,8 L104,96 L28,102 Z" fill={warp} />
        <path d="M22,14 L38,13 L48,100 L31,101 Z" fill={zari} opacity="0.9" />
        <path d="M58,10 L88,8 L104,96 L68,98 Z" fill={zari} opacity="0.88" />
        <path d="M65,24 L94,22 L98,42 L68,44 Z" fill={warp} opacity="0.7" />
      </svg>
    );
  }
  if (type === 'blouse') {
    return (
      <svg viewBox="0 0 120 100" className="w-full h-full">
        <path d="M25,18 C36,12 45,16 60,26 C75,16 84,12 95,18 L112,48 L96,58 L88,42 L86,88 L34,88 L32,42 L24,58 L8,48 Z" fill={blouseColor} />
        <path d="M14,45 L28,53 L24,58 L8,48 Z" fill={zari} />
        <path d="M106,45 L92,53 L96,58 L112,48 Z" fill={zari} />
        <path d="M36,82 L84,82 L84,88 L36,88 Z" fill={zari} opacity="0.85" />
      </svg>
    );
  }
  if (type === 'choker') {
    return (
      <svg viewBox="0 0 120 70" className="w-full h-full">
        <path d="M16,18 C34,46 86,46 104,18" fill="none" stroke={zari} strokeWidth="9" strokeLinecap="round" />
        {[28, 40, 52, 60, 68, 80, 92].map((cx, i) => (
          <circle key={i} cx={cx} cy={38 + (i === 3 ? 6 : Math.abs(i - 3) * -2)} r={i === 3 ? 5 : 3.2} fill="#fff7ea" stroke="#b8862f" strokeWidth="1" />
        ))}
        <circle cx="60" cy="36" r="4.5" fill="#c94336" stroke={zari} strokeWidth="1.5" />
      </svg>
    );
  }
  if (type === 'earrings') {
    return (
      <svg viewBox="0 0 120 90" className="w-full h-full">
        {[38, 82].map((cx, idx) => (
          <g key={idx}>
            <circle cx={cx} cy="22" r="9" fill={zari} stroke="#a6721a" strokeWidth="1.5" />
            <circle cx={cx} cy="22" r="4" fill="#c94336" />
            <path d={`M${cx - 14},56 Q${cx},32 ${cx + 14},56 Z`} fill={zari} stroke="#a6721a" strokeWidth="1.5" />
            {[-10, -5, 0, 5, 10].map((dx, j) => (
              <circle key={j} cx={cx + dx} cy="62" r="2.5" fill="#fff7ea" />
            ))}
          </g>
        ))}
      </svg>
    );
  }
  if (type === 'bangles') {
    return (
      <svg viewBox="0 0 100 90" className="w-full h-full">
        {[18, 28, 38, 48, 58, 68].map((y, i) => (
          <rect
            key={i}
            x="20"
            y={y}
            width="60"
            height="8"
            rx="4"
            fill={i === 0 || i === 5 ? zari : i % 2 === 0 ? warp : '#b8862f'}
            stroke="#755010"
            strokeWidth="0.8"
          />
        ))}
      </svg>
    );
  }
  // belt / oddiyanam
  return (
    <svg viewBox="0 0 180 60" className="w-full h-full">
      <path d="M12,26 Q90,42 168,26 L166,36 Q90,52 14,36 Z" fill={zari} stroke="#9c6b17" strokeWidth="1.2" />
      <circle cx="90" cy="39" r="9" fill={zari} stroke="#9c6b17" strokeWidth="1.5" />
      <circle cx="90" cy="39" r="4" fill="#c94336" />
      {[42, 65, 115, 138].map((cx, i) => (
        <circle key={i} cx={cx} cy="36" r="4.5" fill="#c94336" stroke={zari} strokeWidth="1.5" />
      ))}
    </svg>
  );
}

// Garment on a wooden hanger for The Rack (front or back)
export function RackGarmentSVG({ item, side = 'front' }) {
  if (item.image) {
    return (
      <img
        src={item.image}
        alt={item.name}
        draggable={false}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          transform: side === 'back' ? 'scaleX(-1)' : undefined,
        }}
      />
    );
  }

  const isBlouse = item.category.includes('blouse');
  const isChecked = item.pattern === 'checks';
  const uid = useId().replace(/:/g, '');

  return (
    <svg viewBox="0 0 140 220" className="w-full h-full" style={{ overflow: 'visible', filter: 'drop-shadow(0 10px 14px rgba(0,0,0,0.16))' }}>
      <defs>
        <linearGradient id={`wood-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#85552e" />
          <stop offset="35%" stopColor="#c48a56" />
          <stop offset="65%" stopColor="#a87040" />
          <stop offset="100%" stopColor="#6e4321" />
        </linearGradient>
        <linearGradient id={`cloth-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={item.weft} />
          <stop offset="18%" stopColor={item.warp} />
          <stop offset="32%" stopColor={item.weft} />
          <stop offset="50%" stopColor={side === 'back' ? item.weft : item.warp} />
          <stop offset="68%" stopColor={item.weft} />
          <stop offset="85%" stopColor={item.warp} />
          <stop offset="100%" stopColor={item.weft} />
        </linearGradient>
        <linearGradient id={`zari-rack-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#a8761c" />
          <stop offset="30%" stopColor="#f7dc88" />
          <stop offset="55%" stopColor={item.zari} />
          <stop offset="80%" stopColor="#fae296" />
          <stop offset="100%" stopColor="#9c6b17" />
        </linearGradient>
      </defs>

      {/* Brass hook */}
      <path d="M70,18 C70,6 82,6 82,14 C82,20 72,22 70,28" fill="none" stroke="#8a7446" strokeWidth="3.2" strokeLinecap="round" />

      {/* Wooden hanger */}
      <path d="M18,52 L70,28 L122,52 C125,54 123,59 118,58 L70,38 L22,58 C17,59 15,54 18,52 Z" fill={`url(#wood-${uid})`} />

      {isBlouse ? (
        <g>
          {/* Hanging blouse */}
          <path
            d={
              item.category === 'full-blouse'
                ? 'M32,48 L52,44 C60,54 80,54 88,44 L108,48 L122,126 L106,128 L98,78 L96,138 L44,138 L42,78 L34,128 L18,126 Z'
                : 'M32,48 L52,44 C60,54 80,54 88,44 L108,48 L120,82 L104,88 L96,74 L96,138 L44,138 L44,74 L36,88 L20,82 Z'
            }
            fill={`url(#cloth-${uid})`}
          />
          <rect x="44" y="130" width="52" height="8" fill={item.zari} opacity="0.88" />
          {side === 'back' && (
            <path d="M54,46 Q70,84 86,46" fill="#fff" opacity="0.92" />
          )}
        </g>
      ) : (
        <g>
          {/* Folded saree hanging over hanger */}
          <path d="M26,48 L114,48 L118,196 C95,204 45,204 22,196 Z" fill={`url(#cloth-${uid})`} />
          {/* Pleat shadows */}
          <path d="M44,50 L41,198" stroke="rgba(0,0,0,0.2)" strokeWidth="3" />
          <path d="M70,50 L70,200" stroke="rgba(0,0,0,0.16)" strokeWidth="4" />
          <path d="M96,50 L99,198" stroke="rgba(255,255,255,0.14)" strokeWidth="3" />

          {isChecked && (
            <g opacity="0.38">
              {[58, 82, 106, 130, 154].map((y) => (
                <line key={y} x1="25" y1={y} x2="115" y2={y} stroke={item.zari} strokeWidth="2.5" />
              ))}
              {[38, 56, 74, 92, 106].map((x) => (
                <line key={x} x1={x} y1="48" x2={x} y2="176" stroke={item.weft} strokeWidth="2.5" />
              ))}
            </g>
          )}

          {/* Zari border at bottom */}
          <path d="M23,164 C45,170 95,170 117,164 L118,196 C95,204 45,204 22,196 Z" fill={`url(#zari-rack-${uid})`} opacity="0.96" />
          <path d="M23,174 C45,180 95,180 117,174" stroke={item.weft} strokeWidth="2.2" fill="none" opacity="0.65" />
          <path d="M23,186 C45,192 95,192 117,186" stroke={item.weft} strokeWidth="1.4" fill="none" opacity="0.45" />
          {/* Temple triangles */}
          <path
            d="M24,164 L32,157 L40,165 L48,158 L56,166 L64,159 L72,166 L80,159 L88,166 L96,158 L104,165 L112,157 L117,164 Z"
            fill={`url(#zari-rack-${uid})`}
          />
          {/* Subtle woven gold buttis */}
          {!isChecked &&
            [
              [42, 76], [70, 92], [98, 76], [54, 124], [86, 124], [70, 146],
            ].map(([bx, by], i) => (
              <circle key={i} cx={bx} cy={by} r="2.2" fill={`url(#zari-rack-${uid})`} opacity="0.78" />
            ))}
        </g>
      )}
    </svg>
  );
}
