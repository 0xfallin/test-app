// Shared Canvas 2D helpers for the original robot characters.

export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInOut = (t) => {
  const x = clamp(t);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
};
export const easeBack = (t) => {
  const x = clamp(t) - 1;
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * x * x * x + c1 * x * x;
};
export const perfNow = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

// Reaction bump: 0 → 1 → 0 over `dur` seconds.
export function actK(state, now, dur = 1.05) {
  if (!state || !state.act || !state.actAt) return 0;
  const raw = (now - state.actAt) / (dur * 1000);
  if (raw <= 0 || raw >= 1) return 0;
  return Math.sin(raw * Math.PI);
}
export function actRaw(state, now, dur = 1.05) {
  if (!state || !state.act || !state.actAt) return 1;
  return clamp((now - state.actAt) / (dur * 1000));
}
export function comboK(state, now, dur = 2.2) {
  if (!state || !state.combo || !state.comboAt) return 0;
  const raw = (now - state.comboAt) / (dur * 1000);
  if (raw <= 0 || raw >= 1) return 0;
  return Math.sin(raw * Math.PI);
}
// Reaction envelope for a specific part (reduced motion uses a held pose).
export function partK(state, now, part, dur = 1.05) {
  if (!state || state.act !== part) return 0;
  if (state.reduce) return 0.72;
  return actK(state, now, dur);
}
// 0..1 progress of a specific part reaction, 0 when inactive.
export function partPhase(state, now, part, dur = 0.9) {
  if (!state || state.act !== part) return 0;
  if (state.reduce) return 0.5;
  return clamp((now - state.actAt) / (dur * 1000));
}
export function comboPhase(state, now, dur = 2.2) {
  if (!state || !state.combo || !state.comboAt) return 0;
  if (state.reduce) return 0.5;
  return clamp((now - state.comboAt) / (dur * 1000));
}
export function blinkAt(now, phase = 0) {
  const m = ((now / 1000 + phase) % 4.3 + 4.3) % 4.3;
  return m < 0.13 ? 1 : 0;
}

export function hexA(hex, a = 1) {
  if (!hex) return `rgba(0,0,0,${a})`;
  if (hex.startsWith('rgb')) return hex;
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(full, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r},${g},${b},${a})`;
}

export function withPose(ctx, px, py, pose, fn) {
  const { x = 0, y = 0, rot = 0, sx = 1, sy = 1 } = pose || {};
  ctx.save();
  ctx.translate(px + x, py + y);
  if (rot) ctx.rotate(rot);
  if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
  ctx.translate(-px, -py);
  fn();
  ctx.restore();
}

// ---- Path helpers ---------------------------------------------------------

export function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

export function ellipsePath(ctx, cx, cy, rx, ry, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU);
}

export function fillRound(ctx, x, y, w, h, r, fill, stroke = null, lw = 1.5) {
  roundRectPath(ctx, x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

export function fillEll(ctx, cx, cy, rx, ry, fill, rot = 0, stroke = null, lw = 1.5) {
  ellipsePath(ctx, cx, cy, rx, ry, rot);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

export function strokeLine(ctx, x1, y1, x2, y2, color, lw = 2, cap = 'round') {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = cap;
  ctx.stroke();
  ctx.restore();
}

export function strokePath(ctx, draw, color, lw = 2, fill = null) {
  ctx.save();
  ctx.beginPath();
  draw(ctx);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.restore();
}

export function linGrad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}

export function radGrad(ctx, cx, cy, r0, r1, stops, fx = cx, fy = cy) {
  const g = ctx.createRadialGradient(fx, fy, r0, cx, cy, r1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}

export function glow(ctx, cx, cy, r, color, alpha = 1) {
  if (r <= 0) return;
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  g.addColorStop(0, hexA(color, alpha));
  g.addColorStop(0.55, hexA(color, alpha * 0.35));
  g.addColorStop(1, hexA(color, 0));
  ctx.save();
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function starPath(ctx, cx, cy, R, r, points = 5, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? R : r;
    const a = rot + (i * Math.PI) / points;
    const x = cx + Math.cos(a) * rad;
    const y = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

export function fillStar(ctx, cx, cy, R, r, points, rot, fill, stroke = null, lw = 1) {
  starPath(ctx, cx, cy, R, r, points, rot);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

export function heartPath(ctx, cx, cy, s) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.85);
  ctx.bezierCurveTo(cx - s * 1.35, cy + s * 0.05, cx - s * 0.9, cy - s * 1.05, cx, cy - s * 0.32);
  ctx.bezierCurveTo(cx + s * 0.9, cy - s * 1.05, cx + s * 1.35, cy + s * 0.05, cx, cy + s * 0.85);
  ctx.closePath();
}

export function fillHeart(ctx, cx, cy, s, fill, stroke = null, lw = 1) {
  heartPath(ctx, cx, cy, s);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

// Soft contact shadow under a robot.
export function groundShadow(ctx, cx = 120, cy = 247, rx = 62, ry = 10, alpha = 0.28) {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx);
  g.addColorStop(0, `rgba(24,20,56,${alpha})`);
  g.addColorStop(0.6, `rgba(24,20,56,${alpha * 0.35})`);
  g.addColorStop(1, 'rgba(24,20,56,0)');
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / rx);
  ctx.translate(-cx, -cy);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, rx, 0, TAU);
  ctx.fill();
  ctx.restore();
}

// ---- Face ------------------------------------------------------------------

function heartShape(ctx, cx, cy, s, fill) {
  fillHeart(ctx, cx, cy, s, fill);
}

export function drawFace(ctx, cx, cy, o = {}) {
  const {
    mood = 'calm', blink = 0, gap = 22, rx = 7, ry = 9,
    color = '#1B2140', accent = '#7CFFE3', mouthColor = color,
    mouthY = 16, cheekColor = '#FF7DAF', cheekA = 0.32, lineScale = 1,
  } = o;
  const closed = blink > 0.55 || mood === 'sleep';
  const lw = Math.max(2.2, rx * 0.44) * lineScale;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (cheekA > 0) {
    ctx.fillStyle = hexA(cheekColor, cheekA);
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + side * gap * 1.65, cy + ry * 0.95, rx * 1.0, ry * 0.55, 0, 0, TAU);
      ctx.fill();
    }
  }

  const drawEye = (ex, side) => {
    ctx.save();
    ctx.translate(ex, cy);
    if (mood === 'dizzy') {
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.beginPath();
      for (let a = 0; a <= 6.2; a += 0.5) {
        const r = 1.4 + a * (rx * 0.56 / 6.2);
        const px = Math.cos(a + side * 0.5) * r;
        const py = Math.sin(a + side * 0.5) * r;
        if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    } else if (mood === 'heart') {
      heartShape(ctx, 0, 0, rx * 1.05, '#FF5C8A');
      ctx.fillStyle = 'rgba(255,255,255,.65)';
      ctx.beginPath();
      ctx.arc(-rx * 0.35, -ry * 0.35, rx * 0.22, 0, TAU);
      ctx.fill();
    } else if (mood === 'star') {
      fillStar(ctx, 0, 0, rx * 1.3, rx * 0.5, 4, -Math.PI / 2, '#FFC83D', '#E09A00', 1);
    } else if (mood === 'money') {
      ctx.fillStyle = '#FFD34D';
      ctx.beginPath();
      ctx.arc(0, 0, rx * 1.25, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#B87900';
      ctx.lineWidth = Math.max(1.4, lw * 0.45);
      ctx.stroke();
      ctx.fillStyle = '#8A5200';
      ctx.font = `800 ${Math.round(rx * 1.9)}px system-ui, -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('₱', 0, 0.5);
    } else if (mood === 'happy' || mood === 'laugh' || (mood === 'wink' && side > 0) || closed) {
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(-rx, rx * 0.25);
      ctx.quadraticCurveTo(0, -ry * 1.05, rx, rx * 0.25);
      ctx.stroke();
    } else {
      const size = mood === 'wow' ? 1.18 : 1;
      ellipsePath(ctx, 0, 0, rx * size, ry * size);
      ctx.fillStyle = color;
      ctx.fill();
      // colored iris glow at bottom
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * size, ry * size, 0, 0, TAU);
      ctx.clip();
      ctx.fillStyle = hexA(accent, 0.55);
      ctx.beginPath();
      ctx.ellipse(side * -rx * 0.18, ry * 0.55 * size, rx * 0.72, ry * 0.55, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
      // catchlight
      ctx.fillStyle = 'rgba(255,255,255,.95)';
      ctx.beginPath();
      ctx.arc(-rx * 0.32, -ry * 0.35 * size, Math.max(1.4, rx * 0.32), 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  };

  drawEye(cx - gap, -1);
  drawEye(cx + gap, 1);

  // Mouth (mouthY is relative to the face center)
  const my = cy + mouthY;
  ctx.strokeStyle = mouthColor;
  ctx.fillStyle = mouthColor;
  ctx.lineWidth = lw * 0.9;
  if (mood === 'laugh') {
    ctx.beginPath();
    ctx.moveTo(cx - 8.5, my - 2);
    ctx.quadraticCurveTo(cx, my + 9, cx + 8.5, my - 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = hexA('#FF7A9B', 0.9);
    ctx.beginPath();
    ctx.ellipse(cx, my + 2.6, 4.2, 2.2, 0, 0, TAU);
    ctx.fill();
  } else if (mood === 'wow') {
    ctx.beginPath();
    ctx.ellipse(cx, my + 0.5, 4, 5, 0, 0, TAU);
    ctx.fill();
  } else if (mood === 'dizzy') {
    ctx.beginPath();
    ctx.moveTo(cx - 8, my);
    ctx.quadraticCurveTo(cx - 4, my - 4, cx, my);
    ctx.quadraticCurveTo(cx + 4, my + 4, cx + 8, my);
    ctx.stroke();
  } else if (mood === 'wink') {
    ctx.beginPath();
    ctx.moveTo(cx - 2, my);
    ctx.quadraticCurveTo(cx + 4, my + 5, cx + 9, my - 1);
    ctx.stroke();
  } else if (mood === 'sleep') {
    ctx.beginPath();
    ctx.moveTo(cx - 4, my);
    ctx.quadraticCurveTo(cx, my + 2.5, cx + 4, my);
    ctx.stroke();
  } else if (mood === 'happy') {
    ctx.beginPath();
    ctx.moveTo(cx - 7.5, my - 1.5);
    ctx.quadraticCurveTo(cx, my + 7.5, cx + 7.5, my - 1.5);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(cx - 6.5, my);
    ctx.quadraticCurveTo(cx, my + 5.5, cx + 6.5, my);
    ctx.stroke();
  }
  ctx.restore();
}

// ---- Ambient / FX helpers --------------------------------------------------

export function drawZzz(ctx, t, alpha = 1, color = '#8A94C8') {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.font = '800 11px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  const items = [[166, 70, 0], [178, 54, 0.9], [190, 38, 1.8]];
  for (const [x, y, off] of items) {
    const p = ((t * 0.35 + off) % 2.7) / 2.7;
    ctx.globalAlpha = alpha * Math.sin(p * Math.PI) * 0.9;
    ctx.fillText(p < 0.34 ? 'z' : 'Z', x + Math.sin(p * 6 + off) * 4, y - p * 14);
  }
  ctx.restore();
}

// Deterministic particle burst around (cx, cy). p in 0..1.
export function burst(ctx, p, cx, cy, opts = {}) {
  if (p <= 0 || p >= 1) return;
  const {
    count = 8, colors = ['#FFE36B', '#FFFFFF'], dist = 46, seed = 1,
    size = 4, gravity = 0, shape = 'spark', alpha = 1,
  } = opts;
  const e = easeOut(p);
  ctx.save();
  for (let i = 0; i < count; i++) {
    const a = (i / count) * TAU + hash(seed + i * 2.3) * 0.7;
    const d = dist * (0.55 + hash(seed + i * 5.1) * 0.55) * e;
    const x = cx + Math.cos(a) * d;
    const y = cy + Math.sin(a) * d + gravity * p * p * 24;
    const op = Math.sin(Math.min(1, p * 1.15) * Math.PI) * alpha;
    const s = size * (0.6 + hash(seed + i * 7.7) * 0.7) * (shape === 'star' ? (1 - p * 0.25) : 1);
    ctx.globalAlpha = op;
    ctx.fillStyle = colors[i % colors.length];
    if (shape === 'star') {
      fillStar(ctx, x, y, s * 1.35, s * 0.55, 4, a + p * 1.2, colors[i % colors.length]);
    } else if (shape === 'coin') {
      ctx.beginPath();
      ctx.arc(x, y, s, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(160,100,0,.55)';
      ctx.lineWidth = 1;
      ctx.stroke();
    } else if (shape === 'square') {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a + p * 2.4);
      ctx.fillRect(-s * 0.7, -s * 0.45, s * 1.4, s * 0.9);
      ctx.restore();
    } else if (shape === 'heart') {
      fillHeart(ctx, x, y, s * 0.85, colors[i % colors.length]);
    } else {
      ctx.beginPath();
      ctx.arc(x, y, s * 0.65, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

// Floating ambient sparkles.
export function ambientSparkles(ctx, now, seed, opts = {}) {
  if (!opts.count) return;
  const { count = 5, cx = 120, cy = 120, rx = 70, ry = 80, color = '#FFE9A8', size = 2.2 } = opts;
  const t = now / 1000;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const h1 = hash(seed + i * 3.17);
    const h2 = hash(seed + i * 7.43);
    const h3 = hash(seed + i * 11.9);
    const x = cx + Math.cos(t * (0.4 + h1 * 0.5) + i * 2.1) * rx * (0.45 + h2 * 0.55);
    const y = cy + Math.sin(t * (0.55 + h3 * 0.4) + i * 1.3) * ry * (0.4 + h1 * 0.5) - 8;
    const tw = 0.35 + 0.65 * Math.pow(Math.abs(Math.sin(t * (1.1 + h2 * 1.2) + i)), 2.5);
    ctx.globalAlpha = tw * 0.9;
    ctx.fillStyle = color;
    if (i % 3 === 0) {
      fillStar(ctx, x, y, size * 2.1, size * 0.75, 4, t * 0.4 + i, color);
    } else {
      ctx.beginPath();
      ctx.arc(x, y, size * (0.6 + h3 * 0.6), 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}
