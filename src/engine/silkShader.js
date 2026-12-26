// Pseudocode 4: Two threads and one lamp
// Shared silk & gold zari recipe used across Hero, Footer, Curtains, Endless Saree, and Loom.

export function hexToRgbNorm(hex) {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function lerpColor(c1, c2, t) {
  return {
    r: Math.round(c1.r + (c2.r - c1.r) * t),
    g: Math.round(c1.g + (c2.g - c1.g) * t),
    b: Math.round(c1.b + (c2.b - c1.b) * t),
  };
}

// WebGL vertex & fragment shaders for full-screen cloth with two-thread shot silk,
// gold temple border, woven buttis, and rolling fold transition (Pseudocode 4 & 8).
export const SILK_VERTEX_SHADER = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    v_uv.y = 1.0 - v_uv.y;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

export const SILK_FRAGMENT_SHADER = `
  precision highp float;
  varying vec2 v_uv;

  uniform float u_time;
  uniform vec2 u_pointer;
  uniform vec2 u_resolution;
  uniform vec3 u_warpA;
  uniform vec3 u_weftA;
  uniform vec3 u_zariA;
  uniform vec3 u_warpB;
  uniform vec3 u_weftB;
  uniform vec3 u_zariB;
  uniform float u_wipe;       // 0..1 position of rolling fold (0 = all A, 1 = all B)
  uniform float u_wipeActive; // 0 when idle, 1 during fold wipe
  uniform float u_darkMode;   // 1 for footer maroon depth

  // Hash noise for silk thread micro-weave
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  // Paisley / floral motif mask
  float motifMask(vec2 uv) {
    vec2 grid = vec2(7.0, 4.5);
    vec2 cell = floor(uv * grid);
    vec2 f = fract(uv * grid) - 0.5;
    float checker = mod(cell.x + cell.y, 2.0);
    if (checker < 0.5) return 0.0;
    // Small woven lotus/paisley shape
    float r = length(f * vec2(1.2, 0.95));
    float angle = atan(f.y, f.x);
    float petals = 0.14 + 0.045 * cos(angle * 6.0);
    float body = smoothstep(petals + 0.02, petals - 0.02, r);
    float core = smoothstep(0.06, 0.03, r);
    return clamp(body - core * 0.4, 0.0, 1.0);
  }

  // Temple border along bottom
  float borderMask(vec2 uv) {
    float yFromBottom = 1.0 - uv.y;
    if (yFromBottom > 0.18) return 0.0;
    float band = smoothstep(0.18, 0.172, yFromBottom);
    float temple = abs(fract(uv.x * 26.0) - 0.5) * 2.0;
    float gopuram = step(yFromBottom, 0.11 + (1.0 - temple) * 0.055);
    float stripe1 = smoothstep(0.008, 0.0, abs(yFromBottom - 0.085));
    float stripe2 = smoothstep(0.006, 0.0, abs(yFromBottom - 0.035));
    float filigree = 0.5 + 0.5 * sin(uv.x * 160.0) * cos(yFromBottom * 220.0);
    return clamp(max(gopuram * (0.55 + 0.45 * filigree), max(stripe1, stripe2)) * band, 0.0, 1.0);
  }

  void main() {
    vec2 uv = v_uv;

    // Cloth drape waves + pointer disturbance
    float wave1 = sin(uv.x * 11.0 + u_time * 0.9 + uv.y * 2.2) * 0.55;
    float wave2 = sin(uv.x * 23.0 - u_time * 0.6 + uv.y * 4.5) * 0.25;
    float wave3 = sin(uv.x * 5.2 + u_time * 0.45) * 0.4;

    vec2 toPtr = uv - u_pointer;
    float ptrDist = length(toPtr * vec2(u_resolution.x / max(1.0, u_resolution.y), 1.0));
    float ptrPush = exp(-ptrDist * 5.5) * sin(ptrDist * 22.0 - u_time * 4.0) * 0.35;

    float foldHeight = wave1 + wave2 + wave3 + ptrPush;

    // Rolling fold wipe (Pseudocode 8)
    float foldLine = u_wipe;
    float distToFold = uv.x - foldLine;
    float foldCrest = exp(-distToFold * distToFold * 140.0) * u_wipeActive;
    foldHeight += foldCrest * 2.6;

    // Gather UV on flanks of folds (cloth never stretches, it gathers)
    float dFoldDx = cos(uv.x * 11.0 + u_time * 0.9 + uv.y * 2.2) * 11.0 * 0.55
                  + cos(uv.x * 23.0 - u_time * 0.6 + uv.y * 4.5) * 23.0 * 0.25
                  + cos(uv.x * 5.2 + u_time * 0.45) * 5.2 * 0.4
                  - distToFold * 280.0 * foldCrest;

    vec2 clothUv = uv + vec2(dFoldDx * 0.0022, foldHeight * 0.004);

    // Choose silk A or B across the rolling fold line
    float useB = step(uv.x, foldLine) * step(0.001, u_wipeActive);
    vec3 warp = mix(u_warpA, u_warpB, useB);
    vec3 weft = mix(u_weftA, u_weftB, useB);
    vec3 zari = mix(u_zariA, u_zariB, useB);

    // Surface normal from fold slope
    vec3 normal = normalize(vec3(-dFoldDx * 0.065, -0.08 * cos(uv.y * 6.0), 1.0));
    vec3 viewDir = vec3(0.0, 0.0, 1.0);
    vec3 lightDir = normalize(vec3(0.35 + (u_pointer.x - 0.5) * 0.4, 0.55, 0.85));

    // Pseudocode 4: Two-thread shot silk mixing based on viewing/fold angle
    float angleMix = clamp(0.5 + normal.x * 0.85, 0.0, 1.0);
    float weaveGrid = sin(clothUv.x * u_resolution.x * 0.45) * sin(clothUv.y * u_resolution.y * 0.45);
    vec3 silkBase = mix(warp, weft, clamp(angleMix + weaveGrid * 0.08, 0.0, 1.0));

    // Anisotropic silk sheen stripe across threads
    vec3 halfVec = normalize(lightDir + viewDir);
    float aniso = pow(max(0.0, 1.0 - abs(dot(normal, halfVec) - 0.82) * 3.2), 4.0);
    float diffuse = 0.58 + 0.42 * max(0.0, dot(normal, lightDir));

    vec3 col = silkBase * diffuse + mix(warp, vec3(1.0), 0.45) * aniso * 0.34;

    // Gold zari motifs & temple border (metallic flash when facing lamp)
    float motif = motifMask(clothUv);
    float border = borderMask(clothUv);
    float zariMask = clamp(max(motif * 0.85, border), 0.0, 1.0);

    float specGold = pow(max(0.0, dot(normal, halfVec)), 18.0);
    float threadSparkle = step(0.65, hash(floor(clothUv * u_resolution * 0.35)));
    vec3 goldLit = zari * (0.45 + 0.75 * max(0.0, dot(normal, lightDir)))
                 + vec3(1.0, 0.94, 0.72) * specGold * (0.55 + 0.45 * threadSparkle);

    col = mix(col, goldLit, zariMask * 0.92);

    // Soft vignette for depth
    float vig = 1.0 - smoothstep(0.55, 1.25, length(uv - 0.5) * (1.0 + u_darkMode * 0.25));
    col *= mix(0.86, 1.04, vig);

    // Fold crest shadow on the trailing edge
    float foldShadow = exp(-pow((uv.x - (foldLine + 0.025)), 2.0) * 320.0) * u_wipeActive;
    col *= 1.0 - foldShadow * 0.38;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function createSilkProgram(gl) {
  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      gl.deleteShader(s);
      return null;
    }
    return s;
  };
  const vs = compile(gl.VERTEX_SHADER, SILK_VERTEX_SHADER);
  const fs = compile(gl.FRAGMENT_SHADER, SILK_FRAGMENT_SHADER);
  if (!vs || !fs) return null;

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  const posLoc = gl.getAttribLocation(prog, 'a_pos');
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  return {
    prog,
    uniforms: {
      time: gl.getUniformLocation(prog, 'u_time'),
      pointer: gl.getUniformLocation(prog, 'u_pointer'),
      resolution: gl.getUniformLocation(prog, 'u_resolution'),
      warpA: gl.getUniformLocation(prog, 'u_warpA'),
      weftA: gl.getUniformLocation(prog, 'u_weftA'),
      zariA: gl.getUniformLocation(prog, 'u_zariA'),
      warpB: gl.getUniformLocation(prog, 'u_warpB'),
      weftB: gl.getUniformLocation(prog, 'u_weftB'),
      zariB: gl.getUniformLocation(prog, 'u_zariB'),
      wipe: gl.getUniformLocation(prog, 'u_wipe'),
      wipeActive: gl.getUniformLocation(prog, 'u_wipeActive'),
      darkMode: gl.getUniformLocation(prog, 'u_darkMode'),
    },
  };
}

// 2D fallback / shared procedural silk drawer for curtains, loom, and 2D cards
export function drawSilkFold2D(ctx, x, y, w, h, { warp, weft, zari = '#e8c160', folds = 7, phase = 0, borderHeight = 0.14 }) {
  const cWarp = hexToRgb(warp);
  const cWeft = hexToRgb(weft);
  const strips = Math.max(24, Math.min(80, Math.floor(w / 4)));
  const sw = w / strips;

  for (let i = 0; i < strips; i++) {
    const t = i / strips;
    const wave = Math.sin(t * Math.PI * folds + phase);
    const slope = Math.cos(t * Math.PI * folds + phase);
    // Two-thread mix + anisotropic sheen
    const mixAmt = 0.5 + slope * 0.45;
    const base = lerpColor(cWarp, cWeft, Math.max(0, Math.min(1, mixAmt)));
    const light = 0.72 + wave * 0.24 + Math.max(0, slope) * 0.14;
    const r = Math.min(255, Math.round(base.r * light));
    const g = Math.min(255, Math.round(base.g * light));
    const b = Math.min(255, Math.round(base.b * light));
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(x + i * sw, y, sw + 0.8, h);
  }

  // Zari temple border at bottom
  if (borderHeight > 0) {
    const bh = h * borderHeight;
    const by = y + h - bh;
    const grad = ctx.createLinearGradient(x, by, x, y + h);
    grad.addColorStop(0, zari);
    grad.addColorStop(0.5, '#b8862f');
    grad.addColorStop(1, zari);
    ctx.fillStyle = grad;
    ctx.globalAlpha = 0.82;
    ctx.fillRect(x, by + bh * 0.22, w, bh * 0.78);

    // Temple triangles
    const teeth = Math.max(8, Math.floor(w / 14));
    const tw = w / teeth;
    ctx.beginPath();
    for (let i = 0; i < teeth; i++) {
      ctx.moveTo(x + i * tw, by + bh * 0.24);
      ctx.lineTo(x + (i + 0.5) * tw, by);
      ctx.lineTo(x + (i + 1) * tw, by + bh * 0.24);
    }
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}
