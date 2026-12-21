// Original Canvas 2D characters L1-L4 for the "Toybox Guardians" cast.
// All drawing happens in a 240 x 260 logical coordinate space.

import {
  TAU, clamp, hash, easeOut, blinkAt, hexA, withPose, roundRectPath, ellipsePath,
  fillRound, fillEll, strokeLine, linGrad, radGrad, glow, fillStar, fillHeart,
  groundShadow, drawFace, drawZzz, burst, ambientSparkles, partK, partPhase,
} from './core.js';

// small helper exports reused by botsHigh
export function faceMood(state) {
  if (state.dizzy) return 'dizzy';
  if (state.combo) return 'star';
  if (state.sleep) return 'sleep';
  return state.mood || 'calm';
}

export function sleepAlpha(tt, phase = 0) {
  return 0.5 + Math.sin(tt * 1.6 + phase) * 0.5;
}

export function orbitStars(ctx, now, cx, cy, rx, ry, colors = ['#FFE36B', '#FFFFFF', '#FFB5D3'], count = 3, speed = 3.2) {
  const t = now / 1000;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const a = t * speed + (i * TAU) / count;
    const x = cx + Math.cos(a) * rx;
    const y = cy + Math.sin(a) * ry;
    const s = 6.5 + Math.sin(a) * 1.4;
    ctx.globalAlpha = 0.9;
    fillStar(ctx, x, y, s, s * 0.42, 5, a * 1.4, colors[i % colors.length], 'rgba(150,100,0,.35)', 0.8);
  }
  ctx.restore();
}

// Vertical capsule helper (limb) drawn with a soft highlight line.
function limb(ctx, x1, y1, x2, y2, w, color, hi, outline) {
  strokeLine(ctx, x1, y1, x2, y2, outline || 'rgba(0,0,0,.22)', w + 2.5);
  strokeLine(ctx, x1, y1, x2, y2, color, w);
  strokeLine(ctx, x1 - w * 0.22, y1 + 1, x2 - w * 0.22, y2, hi, Math.max(1.5, w * 0.28));
}

function leafPath(ctx, x, y, len, rot, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.55 * flip, -len * 0.62, len * flip, -len * 0.15);
  ctx.quadraticCurveTo(len * 0.55 * flip, len * 0.4, 0, 0);
  ctx.closePath();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// L1 — Sprout "Pip": egg-shaped mint ceramic bot with a sprout antenna bulb.
// ---------------------------------------------------------------------------
export function drawSprout(ctx, state, now) {
  const tt = state.reduce ? 0 : now / 1000;
  const bob = Math.sin(tt * 1.9) * 3;
  const breathe = Math.sin(tt * 1.9 - 0.5) * 0.014;
  const blink = state.reduce ? 0 : blinkAt(now, 0.3);
  const kH = partK(state, now, 'head');
  const kB = partK(state, now, 'belly');
  const kHL = partK(state, now, 'handL');
  const kHR = partK(state, now, 'handR');
  const kFL = partK(state, now, 'footL');
  const kFR = partK(state, now, 'footR');
  const kA = partK(state, now, 'acc');
  const mood = faceMood(state);
  const dzwob = state.dizzy && !state.reduce ? Math.sin(tt * 11) * 0.085 : 0;
  const hoverLift = state.hover && !state.reduce ? -3 + Math.sin(tt * 7) * 1.2 : 0;

  groundShadow(ctx, 120, 241, 50 - Math.abs(bob) * 0.9, 9, 0.24);

  ctx.save();
  ctx.translate(0, bob + hoverLift);
  ctx.translate(120, 238);
  ctx.rotate(dzwob);
  ctx.scale(1 + breathe, 1 - breathe);
  ctx.translate(-120, -238);

  ctx.save();
  ctx.globalAlpha = state.sleep ? 0.94 : 1;

  // Feet pods
  for (const [fx, kF, side] of [[100, kFL, -1], [140, kFR, 1]]) {
    withPose(ctx, fx, 226, { y: -kF * 9, rot: side * kF * 0.12 }, () => {
      fillEll(ctx, fx, 230, 18, 10, radGrad(ctx, fx, 230, 2, 22, [[0, '#B7F8E4'], [0.55, '#57D2B5'], [1, '#1D8F7E']], fx - 5, 226), 0, 'rgba(14,96,88,.4)', 1.6);
      fillEll(ctx, fx - 4, 226, 9, 3.4, 'rgba(255,255,255,.5)');
    });
  }

  // Arms + mitten hands
  for (const [side, kArm, sx] of [[-1, kHL, 84], [1, kHR, 156]]) {
    const rot = side * -kArm * 0.9 + Math.sin(tt * 1.9 + side) * 0.05;
    withPose(ctx, side < 0 ? 82 : 158, 162, { rot }, () => {
      const hx = side < 0 ? 60 : 180;
      const hy = 193;
      limb(ctx, side < 0 ? 82 : 158, 164, hx, hy - 4, 14, '#4BCBAA', '#B8F9E4', 'rgba(15,105,95,.4)');
      fillEll(ctx, hx, hy, 11.5, 11.5, radGrad(ctx, hx, hy, 2, 14, [[0, '#D8FFF3'], [0.5, '#72E5C6'], [1, '#2C9E88']], hx - 4, hy - 4), 0, 'rgba(15,105,95,.42)', 1.6);
      fillEll(ctx, hx - 3.4, hy - 4, 3.2, 2.2, 'rgba(255,255,255,.6)');
      if (kArm > 0.05 && !state.reduce) {
        // tiny wave ticks
        ctx.save();
        ctx.strokeStyle = hexA('#7CFFE3', 0.85 * kArm);
        ctx.lineWidth = 2;
        for (let i = 0; i < 2; i++) {
          ctx.beginPath();
          ctx.arc(hx, hy, 15 + i * 5, side < 0 ? Math.PI * 0.7 : -Math.PI * 0.3, side < 0 ? Math.PI * 1.25 : Math.PI * 0.3);
          ctx.stroke();
        }
        ctx.restore();
      }
    });
  }

  // Egg body
  const bodyGrad = radGrad(ctx, 120, 176, 8, 92, [[0, '#F4FFFB'], [0.3, '#ABF7DE'], [0.68, '#5CDDBB'], [1, '#219986']], 96, 136);
  ellipsePath(ctx, 120, 175, 48, 55);
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(15,105,95,.42)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // top gloss
  ctx.save();
  ellipsePath(ctx, 120, 175, 48, 55);
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,.45)';
  ctx.beginPath();
  ctx.ellipse(99, 141, 19, 12, -0.55, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(16,120,100,.16)';
  ctx.beginPath();
  ctx.ellipse(142, 212, 38, 26, -0.3, 0, TAU);
  ctx.fill();
  ctx.restore();

  // Belly panel with glowing leaf-heart emblem
  const bPulse = 1 + kB * 0.16 + Math.sin(tt * 2.6) * 0.02;
  withPose(ctx, 120, 188, { sx: bPulse, sy: bPulse }, () => {
    fillEll(ctx, 120, 188, 22, 18, radGrad(ctx, 120, 188, 2, 24, [[0, '#FFFFFF'], [0.55, '#E1FFF6'], [1, '#9BEED8']], 114, 182), 0, 'rgba(18,120,105,.35)', 1.6);
    fillHeart(ctx, 120, 187, 7.2, '#3CCBAE', 'rgba(15,105,95,.4)', 1.2);
    fillStar(ctx, 120, 183.5, 4.6, 2.1, 4, -Math.PI / 2, '#F4FFFB');
  });
  if (state.act === 'belly') {
    const p = partPhase(state, now, 'belly');
    if (p > 0) burst(ctx, p, 120, 188, { count: 6, colors: ['#FFE36B', '#FFFFFF', '#7CFFE3'], dist: 34, size: 3, shape: 'star', seed: 11 });
  }

  // Head + antenna
  withPose(ctx, 120, 150, { y: -kH * 7, rot: kH * 0.15 }, () => {
    // Antenna stalk, leaves and bulb
    withPose(ctx, 120, 66, { rot: Math.sin(tt * 2.2) * 0.07 + kA * 0.45 }, () => {
      strokeLine(ctx, 120, 68, 120, 48, 'rgba(15,105,95,.55)', 4.5);
      strokeLine(ctx, 120, 68, 120, 48, '#7AE7CB', 2.4);
      // little twin leaves
      const sway = Math.sin(tt * 2.6) * 0.12 + kA * 0.4;
      ctx.save();
      ctx.translate(120, 57);
      ctx.rotate(sway);
      leafPath(ctx, -1, 1, 16, 0.55, -1);
      ctx.fillStyle = linGrad(ctx, -14, -10, 0, 4, [[0, '#8BF3BF'], [1, '#1EA776']]);
      ctx.fill();
      ctx.strokeStyle = 'rgba(15,105,95,.4)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      leafPath(ctx, 1, 1, 16, -0.55, 1);
      ctx.fillStyle = linGrad(ctx, 0, -10, 14, 4, [[0, '#A6FFD6'], [1, '#28B484']]);
      ctx.fill();
      ctx.strokeStyle = 'rgba(15,105,95,.4)';
      ctx.stroke();
      ctx.restore();
      // bulb glow
      const pulse = 1 + Math.sin(tt * 3.1) * 0.12 + kA * 0.4;
      glow(ctx, 120, 40, (22 + kA * 14) * pulse, '#7CFFE3', 0.55);
      fillEll(ctx, 120, 40, 10 * pulse, 10 * pulse, radGrad(ctx, 120, 40, 1, 12, [[0, '#FFFFFF'], [0.45, '#B9FFEE'], [1, '#42CFB0']], 117, 37), 0, 'rgba(15,105,95,.45)', 1.8);
      fillEll(ctx, 117, 37, 3.2, 2.4, 'rgba(255,255,255,.85)');
    });

    // Head dome
    const headGrad = radGrad(ctx, 120, 106, 6, 74, [[0, '#F7FFFC'], [0.32, '#B4F9E2'], [0.7, '#62E0BF'], [1, '#279E8A']], 100, 80);
    ellipsePath(ctx, 120, 107, 45, 43);
    ctx.fillStyle = headGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(15,105,95,.42)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.beginPath();
    ctx.ellipse(103, 82, 12, 7, -0.6, 0, TAU);
    ctx.fill();

    drawFace(ctx, 120, 111, {
      mood, blink, gap: 18, rx: 7, ry: 9.4,
      color: '#163A3E', accent: '#7CFFE3', mouthColor: '#163A3E',
      mouthY: 17, cheekColor: '#FF8CB5', cheekA: mood === 'sleep' ? 0.18 : 0.36, lineScale: 1,
    });
    // tiny forehead sprout mark
    fillStar(ctx, 120, 86, 3.6, 1.5, 4, -Math.PI / 2, hexA('#F4FFFB', 0.85));
  });

  ctx.restore();

  // FX
  ambientSparkles(ctx, tt, 3.1, { count: 3, cx: 120, cy: 140, rx: 78, ry: 86, color: '#B7FFE9', size: 2.1 });
  if (state.act === 'acc') {
    const p = partPhase(state, now, 'acc');
    if (p > 0) burst(ctx, p, 120, 38, { count: 6, colors: ['#FFE36B', '#FFFFFF', '#7CFFE3'], dist: 34, size: 3.1, shape: 'star', seed: 21 });
  }
  if (state.dizzy) orbitStars(ctx, now, 120, 60, 32, 10, ['#FFE36B', '#FFFFFF', '#FFB5D3'], 3, 3.4);
  if (state.sleep) drawZzz(ctx, tt, 0.85, '#5AA9A0');

  ctx.restore();
}
// ---------------------------------------------------------------------------
// L2 — Radar "Echo": tall blue bot with ear dishes, ping antenna and sonar belly.
// ---------------------------------------------------------------------------
export function drawRadar(ctx, state, now) {
  const tt = state.reduce ? 0 : now / 1000;
  const bob = Math.sin(tt * 1.6) * 2.4;
  const breathe = Math.sin(tt * 1.6 - 0.4) * 0.011;
  const blink = state.reduce ? 0 : blinkAt(now, 1.4);
  const kH = partK(state, now, 'head');
  const kB = partK(state, now, 'belly');
  const kHL = partK(state, now, 'handL');
  const kHR = partK(state, now, 'handR');
  const kFL = partK(state, now, 'footL');
  const kFR = partK(state, now, 'footR');
  const kA = partK(state, now, 'acc');
  const mood = faceMood(state);
  const dzwob = state.dizzy && !state.reduce ? Math.sin(tt * 11) * 0.08 : 0;
  const hoverLift = state.hover && !state.reduce ? -3 + Math.sin(tt * 7) * 1.2 : 0;

  groundShadow(ctx, 120, 242, 46 - Math.abs(bob), 8.5, 0.24);

  ctx.save();
  ctx.translate(0, bob + hoverLift);
  ctx.translate(120, 240);
  ctx.rotate(dzwob);
  ctx.scale(1 + breathe, 1 - breathe);
  ctx.translate(-120, -240);

  // Feet boots
  for (const [fx, kF] of [[100, kFL], [140, kFR]]) {
    withPose(ctx, fx, 228, { y: -kF * 9 }, () => {
      fillRound(ctx, fx - 15, 224, 30, 17, 7, radGrad(ctx, fx, 230, 2, 24, [[0, '#9FD6FF'], [0.55, '#3E93F5'], [1, '#1857BE']], fx - 5, 226), 'rgba(12,50,120,.45)', 1.6);
      fillRound(ctx, fx - 13, 227, 12, 4, 2, 'rgba(255,255,255,.45)');
      fillRound(ctx, fx - 8, 233, 16, 3.5, 1.7, hexA('#6CF3FF', 0.65 + kF * 0.35));
    });
  }

  // Arms
  for (const [side, kArm] of [[-1, kHL], [1, kHR]]) {
    const rot = side * -kArm * 0.95 + Math.sin(tt * 1.6 + side * 0.8) * 0.04;
    withPose(ctx, side < 0 ? 92 : 148, 160, { rot }, () => {
      const hx = side < 0 ? 74 : 166;
      const hy = 194;
      limb(ctx, side < 0 ? 92 : 148, 162, hx, hy - 4, 12, '#3E8FF0', '#A6D6FF', 'rgba(12,50,120,.42)');
      // cuff
      fillEll(ctx, hx, hy, 10.5, 10.5, radGrad(ctx, hx, hy, 2, 13, [[0, '#EAF7FF'], [0.5, '#7CC4FF'], [1, '#2C78E0']], hx - 3.5, hy - 3.5), 0, 'rgba(12,50,120,.45)', 1.6);
      fillEll(ctx, hx - 3, hy - 3.6, 3, 2, 'rgba(255,255,255,.65)');
      if (kArm > 0.05 && !state.reduce) {
        ctx.save();
        ctx.strokeStyle = hexA('#6CF3FF', 0.85 * kArm);
        ctx.lineWidth = 2;
        for (let i = 0; i < 2; i++) {
          ctx.beginPath();
          ctx.arc(hx, hy, 15 + i * 5, side < 0 ? Math.PI * 0.7 : -Math.PI * 0.3, side < 0 ? Math.PI * 1.25 : Math.PI * 0.3);
          ctx.stroke();
        }
        ctx.restore();
      }
    });
  }

  // Torso
  const torsoGrad = linGrad(ctx, 92, 142, 150, 222, [[0, '#BFE3FF'], [0.35, '#5BA9FF'], [0.8, '#2F7CE6'], [1, '#154FBA']]);
  fillRound(ctx, 93, 143, 54, 79, 17, torsoGrad, 'rgba(12,50,120,.45)', 2);
  ctx.fillStyle = 'rgba(255,255,255,.28)';
  ctx.beginPath();
  ctx.ellipse(108, 160, 9, 16, 0.32, 0, TAU);
  ctx.fill();
  // panel seams
  strokeLine(ctx, 100, 166, 112, 166, 'rgba(12,50,120,.28)', 1.6);
  strokeLine(ctx, 128, 166, 140, 166, 'rgba(12,50,120,.28)', 1.6);

  // Sonar belly disc
  const bScale = 1 + kB * 0.18 + Math.sin(tt * 2.2) * 0.025;
  withPose(ctx, 120, 188, { sx: bScale, sy: bScale }, () => {
    glow(ctx, 120, 188, 34, '#6CF3FF', 0.32);
    fillEll(ctx, 120, 188, 21, 21, radGrad(ctx, 120, 188, 3, 23, [[0, '#0F3F8F'], [0.7, '#1B5CC4'], [1, '#3B8CFF']], 114, 181), 0, 'rgba(8,35,95,.6)', 2);
    ctx.save();
    ellipsePath(ctx, 120, 188, 18, 18);
    ctx.clip();
    for (let i = 0; i < 3; i++) {
      const pr = ((tt * 0.55 + i / 3) % 1);
      ctx.globalAlpha = (1 - pr) * 0.75;
      ctx.strokeStyle = '#7DF5FF';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(120, 188, 4 + pr * 16, 0, TAU);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    const sweep = tt * 1.6;
    const sg = ctx.createLinearGradient(120, 188, 120 + Math.cos(sweep) * 18, 188 + Math.sin(sweep) * 18);
    sg.addColorStop(0, 'rgba(140,255,255,.85)');
    sg.addColorStop(1, 'rgba(140,255,255,0)');
    ctx.strokeStyle = sg;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(120, 188);
    ctx.lineTo(120 + Math.cos(sweep) * 18, 188 + Math.sin(sweep) * 18);
    ctx.stroke();
    ctx.fillStyle = '#DFFFFF';
    ctx.beginPath();
    ctx.arc(120, 188, 2.6, 0, TAU);
    ctx.fill();
    ctx.restore();
  });
  if (state.act === 'belly') {
    const p = partPhase(state, now, 'belly');
    if (p > 0) burst(ctx, p, 120, 188, { count: 7, colors: ['#6CF3FF', '#FFFFFF', '#A9E1FF'], dist: 38, size: 2.8, seed: 31 });
  }

  // Head group with dishes + antenna
  withPose(ctx, 120, 148, { y: -kH * 6, rot: kH * 0.14 }, () => {
    // Ear dishes
    for (const side of [-1, 1]) {
      const ex = side < 0 ? 64 : 176;
      const ey = 104;
      const dishK = state.act === 'acc' ? kA : 0;
      withPose(ctx, ex, ey, { rot: side * (Math.sin(tt * 1.8 + side) * 0.04 + dishK * 0.22), sx: 1 + dishK * 0.1, sy: 1 + dishK * 0.1 }, () => {
        // hinge
        fillRound(ctx, side < 0 ? ex + 14 : ex - 26, ey - 6, 14, 12, 5, '#2763C9', 'rgba(8,35,95,.5)', 1.5);
        // outer dish
        fillEll(ctx, ex, ey, 23, 23, radGrad(ctx, ex, ey, 2, 26, [[0, '#DFF6FF'], [0.4, '#6FC0FF'], [0.8, '#2B7BE6'], [1, '#1649AE']], ex - 7, ey - 8), 0, 'rgba(8,35,95,.55)', 2);
        fillEll(ctx, ex, ey, 17, 17, radGrad(ctx, ex, ey, 1, 18, [[0, '#0E3A86'], [1, '#1E64CF']]), 0, 'rgba(120,240,255,.5)', 1.4);
        fillEll(ctx, ex, ey, 10, 10, radGrad(ctx, ex, ey, 1, 12, [[0, '#F4FEFF'], [0.5, '#8CE9FF'], [1, '#2E86EF']]), 0, 'rgba(8,35,95,.5)', 1.4);
        fillEll(ctx, ex - 5, ey - 6, 5, 3.4, 'rgba(255,255,255,.65)');
        // sonar ping rings
        const ping = ((tt * 0.45 + (side < 0 ? 0 : 0.5)) % 1);
        ctx.save();
        ctx.strokeStyle = hexA('#6CF3FF', (1 - ping) * 0.6);
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        const dir = side < 0 ? Math.PI : 0;
        ctx.arc(ex, ey, 18 + ping * 16, dir - 0.75, dir + 0.75);
        ctx.stroke();
        ctx.restore();
      });
    }

    // Antenna
    withPose(ctx, 120, 62, { rot: Math.sin(tt * 2.4) * 0.08 + kA * 0.35 }, () => {
      strokeLine(ctx, 120, 64, 120, 42, 'rgba(8,35,95,.6)', 4.2);
      strokeLine(ctx, 120, 64, 120, 42, '#7AC6FF', 2.2);
      const ping = (tt * 0.6) % 1;
      ctx.save();
      ctx.strokeStyle = hexA('#6CF3FF', (1 - ping) * 0.7);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(120, 36, 6 + ping * 16, -Math.PI * 0.85, -Math.PI * 0.15);
      ctx.stroke();
      ctx.restore();
      glow(ctx, 120, 36, 18 + kA * 12, '#6CF3FF', 0.55);
      fillEll(ctx, 120, 36, 7 + kA * 1.5, 7 + kA * 1.5, radGrad(ctx, 120, 36, 1, 8, [[0, '#FFFFFF'], [0.5, '#9BF4FF'], [1, '#2B8CF0']], 118, 34), 0, 'rgba(8,35,95,.5)', 1.6);
    });

    // Head casing (rounded square, taller than wide)
    fillRound(ctx, 79, 63, 82, 84, 24, radGrad(ctx, 120, 104, 10, 86, [[0, '#D6F0FF'], [0.3, '#83C6FF'], [0.72, '#3E90F4'], [1, '#1A58C2']], 96, 78), 'rgba(8,35,95,.5)', 2.2);
    // gloss + brow
    ctx.fillStyle = 'rgba(255,255,255,.42)';
    ctx.beginPath();
    ctx.ellipse(104, 82, 17, 8, -0.45, 0, TAU);
    ctx.fill();
    fillRound(ctx, 104, 92, 32, 5, 2.5, 'rgba(16,66,150,.35)');

    drawFace(ctx, 120, 108, {
      mood, blink, gap: 20, rx: 7, ry: 9.6,
      color: '#0F2C66', accent: '#6CF3FF', mouthColor: '#0F2C66',
      mouthY: 18, cheekColor: '#6CF3FF', cheekA: mood === 'sleep' ? 0.12 : 0.22, lineScale: 1,
    });
  });

  // FX
  ambientSparkles(ctx, tt, 7.7, { count: 4, cx: 120, cy: 132, rx: 88, ry: 92, color: '#9BF4FF', size: 2.2 });
  if (state.act === 'acc') {
    const p = partPhase(state, now, 'acc');
    if (p > 0) {
      burst(ctx, p, 120, 36, { count: 7, colors: ['#6CF3FF', '#FFFFFF', '#A9E1FF'], dist: 36, size: 3, shape: 'star', seed: 41 });
      // expanding sonar waves
      ctx.save();
      ctx.strokeStyle = hexA('#6CF3FF', (1 - p) * 0.8);
      ctx.lineWidth = 2.4;
      for (let i = 0; i < 2; i++) {
        const rr = 12 + (p - i * 0.16) * 76;
        if (rr > 0) {
          ctx.beginPath();
          ctx.ellipse(120, 104, rr, rr * 0.68, 0, 0, TAU);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  }
  if (state.dizzy) orbitStars(ctx, now, 120, 58, 34, 10, ['#6CF3FF', '#FFE36B', '#FFFFFF'], 3, 3.4);
  if (state.sleep) drawZzz(ctx, tt, 0.85, '#5B8FD9');

  ctx.restore();
}

// ---------------------------------------------------------------------------
// L3 — Zippy "Dart": amber courier balancing on a single star-hub wheel,
// with a sweeping top fin and coral scarf.
// ---------------------------------------------------------------------------
export function drawZippy(ctx, state, now) {
  const tt = state.reduce ? 0 : now / 1000;
  const bob = Math.sin(tt * 3.0) * 2.4;
  const blink = state.reduce ? 0 : blinkAt(now, 2.1);
  const kH = partK(state, now, 'head');
  const kB = partK(state, now, 'belly');
  const kHL = partK(state, now, 'handL');
  const kHR = partK(state, now, 'handR');
  const kFL = partK(state, now, 'footL');
  const kA = partK(state, now, 'acc');
  const kA2 = partK(state, now, 'acc2');
  const mood = faceMood(state);
  const dzwob = state.dizzy && !state.reduce ? Math.sin(tt * 11) * 0.09 : 0;
  const hoverLift = state.hover && !state.reduce ? -3 + Math.sin(tt * 7) * 1.2 : 0;
  const hop = kFL * 9;
  const wheelRock = Math.sin(tt * 2.6) * 0.2 + (state.reduce ? 0 : kFL * 2.6);

  groundShadow(ctx, 120, 251, 44 - hop * 0.8, 8, 0.24);

  ctx.save();
  ctx.translate(0, bob + hoverLift - hop);

  // Speed lines (subtle, trailing left of the bot)
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const ph = (tt * 1.5 + i * 0.4) % 1;
    const lx = 34 - ph * 16 + i * 4;
    const ly = 118 + i * 34 + Math.sin(tt * 2 + i) * 3;
    ctx.strokeStyle = hexA('#FFB347', (1 - ph) * 0.42);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx + 16 + (1 - ph) * 8, ly);
    ctx.stroke();
  }
  ctx.restore();

  // Single star-hub wheel (drawn behind the fork)
  withPose(ctx, 120, 233, { rot: wheelRock, sx: 1, sy: 1 }, () => {
    glow(ctx, 120, 233, 34, '#FFD86B', 0.18 + kFL * 0.35);
    fillEll(ctx, 120, 233, 24, 24, radGrad(ctx, 120, 233, 6, 25, [[0, '#5A516E'], [0.75, '#2E2942'], [1, '#1B1830']], 112, 224), 0, 'rgba(20,16,40,.6)', 2);
    fillEll(ctx, 120, 233, 18, 18, radGrad(ctx, 120, 233, 2, 20, [[0, '#FFF3BF'], [0.45, '#FFC53D'], [1, '#E07F09']], 114, 227), 0, 'rgba(120,70,0,.55)', 1.6);
    // treads
    ctx.save();
    ctx.strokeStyle = hexA('#FFF1B8', 0.5);
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      ctx.beginPath();
      ctx.moveTo(120 + Math.cos(a) * 20.5, 233 + Math.sin(a) * 20.5);
      ctx.lineTo(120 + Math.cos(a) * 23.5, 233 + Math.sin(a) * 23.5);
      ctx.stroke();
    }
    ctx.restore();
    // star hub
    fillStar(ctx, 120, 233, 12, 5.2, 5, -Math.PI / 2, linGrad(ctx, 110, 222, 130, 244, [[0, '#FFFFFF'], [0.5, '#FFE36B'], [1, '#F59E0B']]), 'rgba(120,70,0,.6)', 1.4);
    fillEll(ctx, 120, 233, 3.4, 3.4, '#FFFDF2', 0, 'rgba(120,70,0,.5)', 1);
  });

  // Fork struts
  strokeLine(ctx, 108, 206, 120, 232, 'rgba(70,45,10,.55)', 6);
  strokeLine(ctx, 132, 206, 120, 232, 'rgba(70,45,10,.55)', 6);
  strokeLine(ctx, 108, 206, 120, 232, '#D98A17', 3.2);
  strokeLine(ctx, 132, 206, 120, 232, '#E89A22', 3.2);

  // Hands
  for (const [side, kArm] of [[-1, kHL], [1, kHR]]) {
    const rot = side * -kArm * 0.95 + Math.sin(tt * 3 + side) * 0.07;
    withPose(ctx, side < 0 ? 88 : 152, 164, { rot }, () => {
      const hx = side < 0 ? 68 : 172;
      const hy = 182;
      limb(ctx, side < 0 ? 88 : 152, 166, hx, hy - 3, 12, '#F5A623', '#FFE9A6', 'rgba(110,60,0,.45)');
      fillEll(ctx, hx, hy, 11, 11, radGrad(ctx, hx, hy, 2, 13, [[0, '#FFF6DA'], [0.5, '#FFC93C'], [1, '#E88A10']], hx - 3.5, hy - 3.5), 0, 'rgba(110,60,0,.48)', 1.6);
      fillEll(ctx, hx - 3, hy - 3.6, 3, 2.2, 'rgba(255,255,255,.7)');
      if (kArm > 0.05 && !state.reduce) {
        ctx.save();
        ctx.strokeStyle = hexA('#FFE36B', 0.85 * kArm);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(hx, hy, 15, side < 0 ? Math.PI * 0.7 : -Math.PI * 0.3, side < 0 ? Math.PI * 1.25 : Math.PI * 0.3);
        ctx.stroke();
        ctx.restore();
      }
    });
  }

  // Scarf tails behind body (flowing to the left)
  const scarfWag = Math.sin(tt * 3.2) * 5 + kA * 16;
  const scarfLift = kA * 12;
  ctx.save();
  for (const [i, base] of [[0, 156], [1, 165]]) {
    ctx.beginPath();
    const x0 = 104 - i * 4;
    const len = 44 + i * 10;
    const wave = Math.sin(tt * 3.4 + i * 1.3) * 5 + scarfWag;
    ctx.moveTo(x0, base);
    ctx.bezierCurveTo(x0 - len * 0.4, base + 4 - scarfLift * 0.5, x0 - len * 0.75, base + wave - scarfLift, x0 - len, base + 10 + wave * 1.2 - scarfLift);
    ctx.lineTo(x0 - len + 2, base + 22 + wave - scarfLift);
    ctx.bezierCurveTo(x0 - len * 0.7, base + 14 + wave - scarfLift, x0 - len * 0.35, base + 16, x0, base + 18);
    ctx.closePath();
    ctx.fillStyle = i === 0 ? linGrad(ctx, x0 - len, base, x0, base, [[0, '#C9351E'], [0.5, '#FF6A3D'], [1, '#FF9C6E']]) : linGrad(ctx, x0 - len, base, x0, base, [[0, '#A82A18'], [0.5, '#E5512A'], [1, '#FF8A5C']]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(110,28,10,.42)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    // cream stripes near the tail tip
    ctx.save();
    ctx.clip();
    ctx.fillStyle = 'rgba(255,244,220,.85)';
    ctx.save();
    ctx.translate(x0 - len * 0.72, base + 8 + wave * 0.5 - scarfLift * 0.5);
    ctx.rotate(-0.16 + i * 0.12);
    ctx.fillRect(-4, -16, 6, 34);
    ctx.restore();
    ctx.restore();
  }
  ctx.restore();

  // Torso (teardrop)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(94, 152);
  ctx.quadraticCurveTo(86, 172, 93, 194);
  ctx.quadraticCurveTo(100, 214, 120, 219);
  ctx.quadraticCurveTo(140, 214, 147, 194);
  ctx.quadraticCurveTo(154, 172, 146, 152);
  ctx.quadraticCurveTo(120, 140, 94, 152);
  ctx.closePath();
  ctx.fillStyle = radGrad(ctx, 120, 184, 6, 74, [[0, '#FFF8DD'], [0.32, '#FFD75C'], [0.7, '#FFA928'], [1, '#E06E05']], 100, 156);
  ctx.fill();
  ctx.strokeStyle = 'rgba(110,60,0,.45)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,.4)';
  ctx.beginPath();
  ctx.ellipse(102, 166, 11, 18, 0.5, 0, TAU);
  ctx.fill();
  ctx.restore();

  // Belly speed dial
  const bScale = 1 + kB * 0.18 + Math.sin(tt * 3) * 0.02;
  withPose(ctx, 120, 190, { sx: bScale, sy: bScale }, () => {
    fillEll(ctx, 120, 190, 21, 18, radGrad(ctx, 120, 190, 2, 22, [[0, '#FFFFFF'], [0.55, '#FFF3CC'], [1, '#FFD37A']], 114, 184), 0, 'rgba(110,60,0,.4)', 1.6);
    // gauge ticks
    ctx.save();
    ctx.strokeStyle = 'rgba(160,90,0,.55)';
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * 0.8 + (i / 4) * Math.PI * 1.4;
      ctx.beginPath();
      ctx.moveTo(120 + Math.cos(a) * 11, 192 + Math.sin(a) * 9.5);
      ctx.lineTo(120 + Math.cos(a) * 14.5, 192 + Math.sin(a) * 12.5);
      ctx.stroke();
    }
    const na = Math.PI * 0.85 + (0.5 + Math.sin(tt * 2.5) * 0.3 + kB * 0.5) * Math.PI * 1.3;
    ctx.strokeStyle = '#E5484D';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(120, 192);
    ctx.lineTo(120 + Math.cos(na) * 13, 192 + Math.sin(na) * 11);
    ctx.stroke();
    ctx.fillStyle = '#7A3E00';
    ctx.beginPath();
    ctx.arc(120, 192, 3, 0, TAU);
    ctx.fill();
    ctx.restore();
  });
  if (state.act === 'belly') {
    const p = partPhase(state, now, 'belly');
    if (p > 0) burst(ctx, p, 120, 190, { count: 6, colors: ['#FFE36B', '#FFFFFF', '#FF9C6E'], dist: 34, size: 3, shape: 'star', seed: 51 });
  }

  // Scarf neck band (sits between body and head)
  const neckWag = Math.sin(tt * 3.2) * 0.05 + kA * 0.08;
  withPose(ctx, 120, 150, { rot: neckWag }, () => {
    fillRound(ctx, 88, 142, 64, 15, 7.5, linGrad(ctx, 88, 142, 152, 157, [[0, '#FF9C6E'], [0.45, '#FF6A3D'], [1, '#C9351E']]), 'rgba(110,28,10,.45)', 1.8);
    fillRound(ctx, 96, 145, 48, 4, 2, 'rgba(255,244,220,.75)');
    fillEll(ctx, 101, 150, 7, 7, radGrad(ctx, 101, 150, 1, 8, [[0, '#FFF6DA'], [0.6, '#FFB347'], [1, '#D96A00']], 99, 148), 0, 'rgba(110,60,0,.45)', 1.4);
  });

  // Head + fin
  withPose(ctx, 120, 148, { y: -kH * 6, rot: kH * 0.16 }, () => {
    // Top fin (acc2) rises behind the head
    withPose(ctx, 126, 72, { rot: Math.sin(tt * 3.4) * 0.06 + kA2 * 0.4 }, () => {
      ctx.beginPath();
      ctx.moveTo(108, 76);
      ctx.quadraticCurveTo(112, 42, 146, 24);
      ctx.quadraticCurveTo(140, 52, 136, 78);
      ctx.closePath();
      ctx.fillStyle = linGrad(ctx, 112, 26, 142, 76, [[0, '#FFF1B8'], [0.4, '#FF8C26'], [1, '#D9480F']]);
      ctx.fill();
      ctx.strokeStyle = 'rgba(110,40,0,.45)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.save();
      ctx.strokeStyle = 'rgba(255,244,220,.7)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(118, 64);
      ctx.quadraticCurveTo(124, 46, 140, 34);
      ctx.stroke();
      ctx.restore();
    });

    // Head
    const headGrad = radGrad(ctx, 120, 106, 6, 72, [[0, '#FFFBEA'], [0.32, '#FFE27A'], [0.7, '#FFB42E'], [1, '#E07F09']], 98, 78);
    ellipsePath(ctx, 120, 108, 42, 41);
    ctx.fillStyle = headGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(110,60,0,.45)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.beginPath();
    ctx.ellipse(101, 84, 13, 7.5, -0.55, 0, TAU);
    ctx.fill();
    // racing stripe
    ctx.save();
    ellipsePath(ctx, 120, 108, 42, 41);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,106,61,.75)';
    ctx.beginPath();
    ctx.ellipse(120, 71, 30, 8, 0, 0, TAU);
    ctx.fill();
    ctx.restore();

    drawFace(ctx, 120, 108, {
      mood, blink, gap: 17, rx: 7.2, ry: 9.6,
      color: '#4A2A00', accent: '#FFE9A6', mouthColor: '#4A2A00',
      mouthY: 18, cheekColor: '#FF8C61', cheekA: mood === 'sleep' ? 0.16 : 0.38, lineScale: 1,
    });
  });

  // FX
  ambientSparkles(ctx, tt, 5.3, { count: 4, cx: 120, cy: 136, rx: 84, ry: 88, color: '#FFE9A6', size: 2.1 });
  if (state.act === 'acc') {
    const p = partPhase(state, now, 'acc');
    if (p > 0) burst(ctx, p, 62, 166, { count: 7, colors: ['#FFE36B', '#FFFFFF', '#FF6A3D'], dist: 36, size: 3, seed: 61 });
  }
  if (state.act === 'acc2') {
    const p = partPhase(state, now, 'acc2');
    if (p > 0) burst(ctx, p, 136, 40, { count: 6, colors: ['#FFE36B', '#FFFFFF'], dist: 32, size: 3, shape: 'star', seed: 63 });
  }
  if (state.dizzy) orbitStars(ctx, now, 120, 60, 32, 10, ['#FFE36B', '#FFFFFF', '#FF6A3D'], 3, 3.6);
  if (state.sleep) drawZzz(ctx, tt, 0.85, '#C08A2A');

  ctx.restore();
}

// ---------------------------------------------------------------------------
// L4 — Forge "Block": boxy riveted furnace bot with gear shoulder, chimney
// vent, glowing furnace belly and steel-toe boots.
// ---------------------------------------------------------------------------
export function drawForge(ctx, state, now) {
  const tt = state.reduce ? 0 : now / 1000;
  const bob = Math.sin(tt * 1.7) * 2;
  const breathe = Math.sin(tt * 1.7 - 0.4) * 0.012;
  const blink = state.reduce ? 0 : blinkAt(now, 3.3);
  const kH = partK(state, now, 'head');
  const kB = partK(state, now, 'belly');
  const kHL = partK(state, now, 'handL');
  const kHR = partK(state, now, 'handR');
  const kFL = partK(state, now, 'footL');
  const kFR = partK(state, now, 'footR');
  const kA = partK(state, now, 'acc');
  const kA2 = partK(state, now, 'acc2');
  const mood = faceMood(state);
  const dzwob = state.dizzy && !state.reduce ? Math.sin(tt * 10) * 0.07 : 0;
  const hoverLift = state.hover && !state.reduce ? -3 + Math.sin(tt * 7) * 1.2 : 0;
  const flicker = 0.72 + Math.sin(tt * 7.2) * 0.14 + Math.sin(tt * 11.3) * 0.08;
  const heat = state.sleep ? 0.35 : 1;

  groundShadow(ctx, 120, 244, 56 - Math.abs(bob), 9.5, 0.26);

  ctx.save();
  ctx.translate(0, bob + hoverLift);
  ctx.translate(120, 240);
  ctx.rotate(dzwob);
  ctx.scale(1 + breathe, 1 - breathe);
  ctx.translate(-120, -240);

  // Chimney (acc2) behind right shoulder
  withPose(ctx, 168, 96, { rot: Math.sin(tt * 2.2) * 0.02 + kA2 * 0.14, y: -kA2 * 4 }, () => {
    // pipe reaches down behind the shoulder so it reads as mounted
    fillRound(ctx, 160, 62, 18, 86, 5, linGrad(ctx, 160, 62, 178, 62, [[0, '#8A94A8'], [0.35, '#D7DEEA'], [0.7, '#7C879C'], [1, '#4A5368']]), 'rgba(30,35,55,.55)', 1.8);
    // cap
    fillRound(ctx, 155, 54, 28, 12, 5, linGrad(ctx, 155, 54, 183, 54, [[0, '#A5AEC0'], [0.4, '#E8EDF5'], [1, '#5A6478']]), 'rgba(30,35,55,.55)', 1.8);
    // ember mouth
    glow(ctx, 169, 54, 16 + kA2 * 16, '#FFB347', 0.45 + flicker * 0.3);
    fillEll(ctx, 169, 56, 10, 3.4, '#3A2420');
    // rivet bands
    fillRound(ctx, 159, 78, 20, 5, 2, 'rgba(40,46,64,.45)');
    fillRound(ctx, 159, 110, 20, 5, 2, 'rgba(40,46,64,.45)');
    fillRound(ctx, 159, 136, 20, 5, 2, 'rgba(40,46,64,.45)');
    // smoke puffs
    if (!state.reduce) {
      for (let i = 0; i < 3; i++) {
        const ph = ((tt * (0.45 + kA2 * 0.5) + i / 3) % 1);
        const sx = 169 + Math.sin(ph * 5 + i) * 9 + ph * 8;
        const sy = 48 - ph * 38;
        ctx.globalAlpha = (1 - ph) * (0.5 + kA2 * 0.35);
        fillEll(ctx, sx, sy, 5 + ph * 8, 5 + ph * 8, 'rgba(214,218,230,.75)');
      }
      ctx.globalAlpha = 1;
    }
    if (state.act === 'acc2') {
      const p = partPhase(state, now, 'acc2');
      if (p > 0) burst(ctx, p, 169, 40, { count: 8, colors: ['#FFB347', '#FFE36B', '#FFFFFF'], dist: 38, size: 3.2, shape: 'square', seed: 71 });
    }
  });

  // Feet boots
  for (const [fx, kF] of [[96, kFL], [144, kFR]]) {
    withPose(ctx, fx, 230, { y: -kF * 8 }, () => {
      fillRound(ctx, fx - 21, 225, 42, 17, 6, linGrad(ctx, fx - 21, 225, fx + 21, 242, [[0, '#E05A4A'], [0.55, '#B8322B'], [1, '#7A1C1A']]), 'rgba(70,18,18,.5)', 1.8);
      // steel toe cap
      fillRound(ctx, fx - 19, 228, 16, 11, 5, linGrad(ctx, fx - 19, 228, fx - 3, 240, [[0, '#E8EDF5'], [0.5, '#A5AEC0'], [1, '#6B7385']]), 'rgba(30,35,55,.45)', 1.4);
      fillRound(ctx, fx - 17, 230, 8, 2.6, 1.3, 'rgba(255,255,255,.6)');
      fillRound(ctx, fx - 21, 238, 42, 4, 2, 'rgba(40,20,20,.35)');
    });
  }

  // Gear shoulder (acc) behind left arm
  withPose(ctx, 56, 156, { rot: (state.reduce ? 0 : tt * 0.7) + kA * 3.2 + Math.sin(tt * 1.7) * 0.08, sx: 1 + kA * 0.1, sy: 1 + kA * 0.1 }, () => {
    fillStar(ctx, 56, 156, 25, 17, 8, 0, null);
    ctx.fillStyle = linGrad(ctx, 32, 132, 80, 180, [[0, '#FFE27A'], [0.45, '#FFB347'], [1, '#B85C12']]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,48,10,.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
    fillEll(ctx, 56, 156, 12, 12, radGrad(ctx, 56, 156, 2, 14, [[0, '#FFF4CC'], [0.5, '#D9A13C'], [1, '#8A5A18']]), 0, 'rgba(90,48,10,.55)', 1.6);
    fillEll(ctx, 56, 156, 4.5, 4.5, '#4A3A2E', 0, 'rgba(30,20,10,.6)', 1.4);
  });

  // Arms
  for (const [side, kArm] of [[-1, kHL], [1, kHR]]) {
    const rot = side * -kArm * 0.85 + Math.sin(tt * 1.7 + side) * 0.035;
    withPose(ctx, side < 0 ? 80 : 160, 166, { rot }, () => {
      const hx = side < 0 ? 56 : 186;
      const hy = side < 0 ? 206 : 208;
      limb(ctx, side < 0 ? 80 : 160, 168, hx, hy - 4, 17, '#D64538', '#FFB18A', 'rgba(70,18,18,.5)');
      // joint band
      fillRound(ctx, side < 0 ? 66 : 160, 182, 16, 6, 3, 'rgba(40,46,64,.5)');
      // mitten fist
      fillEll(ctx, hx, hy, 14.5, 14, radGrad(ctx, hx, hy, 2, 16, [[0, '#FFD9C2'], [0.42, '#FF8A5B'], [1, '#A7261F']], hx - 4, hy - 5), 0, 'rgba(70,18,18,.52)', 1.8);
      fillEll(ctx, hx - 4, hy - 4.6, 4, 2.6, 'rgba(255,255,255,.6)');
      // knuckle bolts
      fillEll(ctx, hx + (side < 0 ? -5 : 5), hy + 2, 2.2, 2.2, 'rgba(255,225,190,.85)');
      if (kArm > 0.05 && !state.reduce) {
        ctx.save();
        ctx.strokeStyle = hexA('#FFB347', 0.85 * kArm);
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(hx, hy, 19, side < 0 ? Math.PI * 0.7 : -Math.PI * 0.3, side < 0 ? Math.PI * 1.25 : Math.PI * 0.3);
        ctx.stroke();
        ctx.restore();
      }
    });
  }

  // Boxy furnace torso
  const torsoGrad = linGrad(ctx, 78, 144, 162, 224, [[0, '#FFC39E'], [0.3, '#FF7D5C'], [0.7, '#E8483D'], [1, '#9E2820']]);
  fillRound(ctx, 78, 146, 84, 80, 15, torsoGrad, 'rgba(70,18,18,.55)', 2.2);
  ctx.fillStyle = 'rgba(255,255,255,.3)';
  ctx.beginPath();
  ctx.ellipse(96, 160, 10, 16, 0.42, 0, TAU);
  ctx.fill();
  // rivets on torso corners
  for (const [rx, ry] of [[88, 156], [152, 156], [88, 216], [152, 216]]) {
    fillEll(ctx, rx, ry, 3, 3, radGrad(ctx, rx, ry, 0.5, 3.4, [[0, '#FFF4E0'], [0.6, '#D9B08C'], [1, '#8A4A36']], rx - 1, ry - 1), 0, 'rgba(70,30,20,.5)', 1);
  }
  // side vent slits
  for (let i = 0; i < 3; i++) {
    fillRound(ctx, 84, 174 + i * 11, 9, 5, 2.5, 'rgba(60,16,14,.55)');
    fillRound(ctx, 147, 174 + i * 11, 9, 5, 2.5, 'rgba(60,16,14,.55)');
    fillRound(ctx, 84, 175 + i * 11, 9, 2, 1, hexA('#FFB347', 0.35 + flicker * 0.45 * heat));
    fillRound(ctx, 147, 175 + i * 11, 9, 2, 1, hexA('#FFB347', 0.35 + flicker * 0.45 * heat));
  }

  // Furnace belly window
  const bScale = 1 + kB * 0.1 + Math.sin(tt * 1.7) * 0.012;
  withPose(ctx, 120, 191, { sx: bScale, sy: bScale }, () => {
    glow(ctx, 120, 191, 40 + kB * 14, '#FF9A3D', (0.28 + flicker * 0.22) * heat + kB * 0.25);
    fillRound(ctx, 99, 171, 42, 40, 9, radGrad(ctx, 120, 191, 4, 34, [[0, '#FFF4B8'], [0.35, '#FFB347'], [0.72, '#F0521E'], [1, '#6E1A14']], 120, 196), 'rgba(50,16,12,.8)', 2.4);
    // flames
    ctx.save();
    roundRectPath(ctx, 101, 173, 38, 36, 8);
    ctx.clip();
    ctx.fillStyle = hexA('#FFE36B', (0.55 + flicker * 0.35) * heat);
    for (let i = 0; i < 3; i++) {
      const fx = 110 + i * 10;
      const fh = 12 + Math.sin(tt * 8 + i * 1.9) * 5 + kB * 8;
      ctx.beginPath();
      ctx.moveTo(fx - 5, 207);
      ctx.quadraticCurveTo(fx - 5 + Math.sin(tt * 6 + i) * 2, 207 - fh * 0.6, fx + Math.sin(tt * 7 + i) * 2, 207 - fh);
      ctx.quadraticCurveTo(fx + 5 + Math.sin(tt * 5 + i) * 2, 207 - fh * 0.5, fx + 5, 207);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    // grate bars
    for (const gx of [109, 120, 131]) {
      fillRound(ctx, gx - 2, 172, 4, 38, 2, 'rgba(56,22,16,.85)');
      fillRound(ctx, gx - 1.2, 173, 1.6, 36, 0.8, 'rgba(255,190,120,.28)');
    }
    fillRound(ctx, 97, 169, 46, 7, 3.5, linGrad(ctx, 97, 169, 143, 176, [[0, '#D7DEEA'], [0.5, '#8A94A8'], [1, '#4A5368']]), 'rgba(30,35,55,.55)', 1.4);
    for (const bx of [102, 120, 138]) fillEll(ctx, bx, 172.5, 2, 2, '#E8EDF5');
  });
  if (state.act === 'belly') {
    const p = partPhase(state, now, 'belly');
    if (p > 0) {
      burst(ctx, p, 120, 190, { count: 9, colors: ['#FFE36B', '#FF9A3D', '#FF5A4D', '#FFFFFF'], dist: 44, size: 3.2, shape: 'square', seed: 81, gravity: 0.6 });
      if (!state.reduce) {
        ctx.save();
        ctx.strokeStyle = hexA('#FFB347', (1 - p) * 0.7);
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(120, 191, 26 + p * 32, 22 + p * 30, 0, 0, TAU);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  // Head (boxy, behind slight brow plate)
  withPose(ctx, 120, 148, { y: -kH * 6, rot: kH * 0.12 }, () => {
    fillRound(ctx, 82, 80, 76, 66, 13, radGrad(ctx, 120, 112, 8, 66, [[0, '#FFE3D0'], [0.32, '#FF9A72'], [0.7, '#E8483D'], [1, '#9E2820']], 98, 90), 'rgba(70,18,18,.55)', 2.2);
    ctx.fillStyle = 'rgba(255,255,255,.38)';
    ctx.beginPath();
    ctx.ellipse(101, 95, 14, 6.5, -0.35, 0, TAU);
    ctx.fill();
    // brow plate
    fillRound(ctx, 92, 88, 56, 10, 5, linGrad(ctx, 92, 88, 148, 98, [[0, '#FFD0AC'], [0.5, '#F07A56'], [1, '#B33A2C']]), 'rgba(70,18,18,.42)', 1.6);
    // rivets across brow
    for (const rx of [100, 120, 140]) fillEll(ctx, rx, 93, 2.3, 2.3, 'rgba(255,236,214,.9)');
    // side bolts
    fillEll(ctx, 86, 122, 4.2, 4.2, '#8A94A8', 0, 'rgba(30,35,55,.5)', 1.2);
    fillEll(ctx, 154, 122, 4.2, 4.2, '#8A94A8', 0, 'rgba(30,35,55,.5)', 1.2);

    drawFace(ctx, 120, 117, {
      mood, blink, gap: 19, rx: 7.2, ry: 9.2,
      color: '#4A1410', accent: '#FFE0B5', mouthColor: '#4A1410',
      mouthY: 18, cheekColor: '#FF8A5B', cheekA: mood === 'sleep' ? 0.16 : 0.34, lineScale: 1,
    });
    // determined little brows
    ctx.save();
    ctx.strokeStyle = 'rgba(74,20,16,.85)';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(96, 104);
    ctx.lineTo(108, 107);
    ctx.moveTo(144, 104);
    ctx.lineTo(132, 107);
    ctx.stroke();
    ctx.restore();
  });

  // Gear spin FX
  if (state.act === 'acc') {
    const p = partPhase(state, now, 'acc');
    if (p > 0) {
      burst(ctx, p, 56, 156, { count: 7, colors: ['#FFE36B', '#FFFFFF', '#FFB347'], dist: 36, size: 3, shape: 'square', seed: 91 });
      ctx.save();
      ctx.strokeStyle = hexA('#FFE27A', (1 - p) * 0.75);
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(56, 156, 28 + p * 18, p * 3, p * 3 + Math.PI * 1.4);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Ambient embers rising from the furnace
  if (!state.reduce) {
    for (let i = 0; i < 4; i++) {
      const ph = ((tt * 0.32 + i * 0.27) % 1);
      const ex = 102 + hash(i * 3.7) * 36 + Math.sin(tt * 2 + i * 2) * 8;
      const ey = 206 - ph * 88;
      ctx.globalAlpha = (1 - ph) * 0.85 * heat;
      fillEll(ctx, ex, ey, 1.8 + (1 - ph) * 1.4, 1.8 + (1 - ph) * 1.4, i % 2 ? '#FFE36B' : '#FF9A3D');
    }
    ctx.globalAlpha = 1;
  }
  ambientSparkles(ctx, tt, 9.1, { count: 3, cx: 120, cy: 132, rx: 88, ry: 92, color: '#FFC56B', size: 2 });
  if (state.dizzy) orbitStars(ctx, now, 120, 62, 34, 10, ['#FFE36B', '#FF9A3D', '#FFFFFF'], 3, 3.4);
  if (state.sleep) drawZzz(ctx, tt, 0.85, '#A65850');

  ctx.restore();
}
