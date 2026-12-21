// Original Canvas 2D characters L5-L8 for the "Toybox Guardians" cast.
// All drawing happens in a 240 x 260 logical coordinate space.

import {
  TAU, clamp, hash, easeOut, easeInOut, blinkAt, hexA, withPose, roundRectPath, ellipsePath,
  fillRound, fillEll, strokeLine, linGrad, radGrad, glow, fillStar, fillHeart,
  groundShadow, drawFace, drawZzz, burst, ambientSparkles, partK, partPhase, comboK, comboPhase,
} from './core.js';
import { faceMood, orbitStars } from './botsLow.js';

function limb(ctx, x1, y1, x2, y2, w, color, hi, outline) {
  strokeLine(ctx, x1, y1, x2, y2, outline || 'rgba(0,0,0,.22)', w + 2.5);
  strokeLine(ctx, x1, y1, x2, y2, color, w);
  strokeLine(ctx, x1 - w * 0.22, y1 + 1, x2 - w * 0.22, y2, hi, Math.max(1.5, w * 0.28));
}

function lightning(ctx, x1, y1, x2, y2, seed, alpha, width = 2.4, color = '#8DF6FF') {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const segs = 4;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  for (let i = 1; i < segs; i++) {
    const p = i / segs;
    const nx = -(y2 - y1);
    const ny = x2 - x1;
    const len = Math.hypot(nx, ny) || 1;
    const jitter = (hash(seed + i * 3.3) - 0.5) * 16;
    ctx.lineTo(x1 + (x2 - x1) * p + (nx / len) * jitter, y1 + (y2 - y1) * p + (ny / len) * jitter);
  }
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

function twoPointStar(ctx, cx, cy, R, fill, stroke, rot = -Math.PI / 2) {
  fillStar(ctx, cx, cy, R, R * 0.42, 5, rot, fill, stroke, 1.5);
}

// ---------------------------------------------------------------------------
// L5 — Volt "Jolt": floating diamond-orb bot with a bolt antenna, orbiting
// energy rings, coil hands, glowing core and hover pods.
// ---------------------------------------------------------------------------
export function drawVolt(ctx, state, now) {
  const tt = state.reduce ? 0 : now / 1000;
  const float = Math.sin(tt * 2.2) * 4.5;
  const breathe = Math.sin(tt * 2.2 - 0.3) * 0.014;
  const blink = state.reduce ? 0 : blinkAt(now, 0.9);
  const kH = partK(state, now, 'head');
  const kB = partK(state, now, 'belly');
  const kHL = partK(state, now, 'handL');
  const kHR = partK(state, now, 'handR');
  const kFL = partK(state, now, 'footL');
  const kFR = partK(state, now, 'footR');
  const kA = partK(state, now, 'acc');
  const kA2 = partK(state, now, 'acc2');
  const mood = faceMood(state);
  const dzwob = state.dizzy && !state.reduce ? Math.sin(tt * 11) * 0.09 : 0;
  const hoverLift = state.hover && !state.reduce ? -3 + Math.sin(tt * 7) * 1.4 : 0;
  const corePulse = 1 + Math.sin(tt * 4.1) * 0.07 + kB * 0.25;

  groundShadow(ctx, 120, 246, 44 - float * 1.2, 8, 0.2);

  ctx.save();
  ctx.translate(0, float + hoverLift);
  ctx.translate(120, 190);
  ctx.rotate(dzwob);
  ctx.scale(1 + breathe, 1 - breathe);
  ctx.translate(-120, -190);

  // --- Back half of the orbit rings -----------------
  const ringRot = -0.18;
  const ringScale = 1 + kA2 * 0.12 + Math.sin(tt * 2.2) * 0.025;
  const ringRx = 74 * ringScale;
  const ringRy = 20 * ringScale;
  ctx.save();
  ctx.translate(120, 158);
  ctx.rotate(ringRot);
  ctx.scale(1, ringRy / ringRx);
  ctx.strokeStyle = hexA('#8DF6FF', 0.4 + kA2 * 0.3);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, ringRx, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = hexA('#C6A6FF', 0.55);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, ringRx * 0.86, 0, TAU);
  ctx.stroke();
  ctx.restore();

  // Hover pods / feet
  for (const [side, kF, px] of [[-1, kFL, 100], [1, kFR, 140]]) {
    withPose(ctx, px, 226, { y: -kF * 8 + Math.sin(tt * 3.4 + side) * 1.4 }, () => {
      // thruster flame
      const fl = 8 + Math.sin(tt * 12 + side) * 2.5 + kF * 8;
      glow(ctx, px, 236, 18 + fl, '#8DF6FF', 0.5 + kF * 0.3);
      fillEll(ctx, px, 235 + fl * 0.25, 7 + kF * 2, fl * 0.6, linGrad(ctx, px, 230, px, 246, [[0, 'rgba(141,246,255,.95)'], [1, 'rgba(141,246,255,0)']]));
      // pod body
      fillEll(ctx, px, 230, 15, 8.5, radGrad(ctx, px, 229, 2, 17, [[0, '#F4EEFF'], [0.4, '#B58CFF'], [1, '#5B34B8']], px - 5, 226), 0, 'rgba(40,18,100,.5)', 1.8);
      fillEll(ctx, px - 4, 227, 6, 2.2, 'rgba(255,255,255,.65)');
      fillEll(ctx, px, 235, 9, 3, hexA('#8DF6FF', 0.75 + kF * 0.25));
      if (kF > 0.05 && !state.reduce) {
        ctx.save();
        ctx.strokeStyle = hexA('#8DF6FF', (1 - partPhase(state, now, side < 0 ? 'footL' : 'footR')) * 0.8);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, 234, 14 + partPhase(state, now, side < 0 ? 'footL' : 'footR') * 16, 0, Math.PI);
        ctx.stroke();
        ctx.restore();
      }
    });
  }

  // --- Hands on little energy coils -----------------
  for (const [side, kArm, cx] of [[-1, kHL, 66], [1, kHR, 174]]) {
    const hy = 196 + Math.sin(tt * 2.6 + side * 1.4) * 2.2 - kArm * 10;
    const hx = cx + side * kArm * 8;
    // coil arcs from torso shoulder
    ctx.save();
    ctx.strokeStyle = hexA('#8DF6FF', 0.7);
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 3; i++) {
      const t0 = i / 3;
      const sx = side < 0 ? 94 : 146;
      const sy = 176 + i * 5;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo((sx + hx) / 2 + side * (i % 2 ? 5 : -5), (sy + hy) / 2, sx + (hx - sx) * (t0 + 0.36), sy + (hy - sy) * (t0 + 0.36));
      ctx.stroke();
    }
    ctx.restore();
    withPose(ctx, hx, hy, { rot: side * Math.sin(tt * 2.6 + side) * 0.1 }, () => {
      glow(ctx, hx, hy, 22 + kArm * 12, '#FF9CE4', 0.35 + kArm * 0.3);
      fillEll(ctx, hx, hy, 12, 12, radGrad(ctx, hx, hy, 2, 14, [[0, '#FFF0FF'], [0.4, '#E29BFF'], [1, '#7A3FD8']], hx - 3.5, hy - 4), 0, 'rgba(40,18,100,.5)', 1.8);
      fillEll(ctx, hx - 3.4, hy - 4, 3.6, 2.4, 'rgba(255,255,255,.75)');
      // crackle
      ctx.save();
      ctx.strokeStyle = hexA('#8DF6FF', 0.75 + kArm * 0.25);
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(hx - 6, hy - 7);
      ctx.lineTo(hx - 9, hy - 4 + Math.sin(tt * 9 + side) * 1.5);
      ctx.moveTo(hx + 6, hy + 6);
      ctx.lineTo(hx + 10, hy + 4 + Math.cos(tt * 8 + side) * 1.5);
      ctx.stroke();
      ctx.restore();
    });
    if (kArm > 0.05 && !state.reduce) {
      const p = partPhase(state, now, side < 0 ? 'handL' : 'handR');
      if (p > 0) lightning(ctx, hx, hy, 120, 190 - side * 6, side + 4, (1 - p) * 0.9, 2.4, '#FFE36B');
    }
  }

  // --- Torso orb ------------------------------------
  const torsoGrad = radGrad(ctx, 120, 186, 8, 56, [[0, '#F8F0FF'], [0.3, '#CBAAFF'], [0.62, '#A06BF7'], [0.85, '#FF5CC8'], [1, '#6A2FBE']], 100, 164);
  ellipsePath(ctx, 120, 186, 36, 35);
  ctx.fillStyle = torsoGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,18,100,.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.42)';
  ctx.beginPath();
  ctx.ellipse(104, 166, 11, 6, -0.5, 0, TAU);
  ctx.fill();

  // Glowing core belly
  withPose(ctx, 120, 190, { sx: corePulse, sy: corePulse }, () => {
    glow(ctx, 120, 190, 34, '#8DF6FF', 0.42 + kB * 0.3);
    fillEll(ctx, 120, 190, 19, 19, linGrad(ctx, 102, 172, 138, 208, [[0, '#6E4BD8'], [0.5, '#3B2A9E'], [1, '#2A1B78']]), 0, 'rgba(20,8,70,.65)', 2);
    fillEll(ctx, 120, 190, 14, 14, radGrad(ctx, 120, 190, 1, 16, [[0, '#FFFFFF'], [0.35, '#C9FBFF'], [0.72, '#59E8FF'], [1, '#3F8CFF']], 117, 186), 0, 'rgba(20,8,70,.45)', 1.4);
    // pac-man-ish energy swirl / mini bolt
    ctx.beginPath();
    ctx.moveTo(124, 181);
    ctx.lineTo(115, 191);
    ctx.lineTo(121, 191);
    ctx.lineTo(116, 200);
    ctx.lineTo(127, 188);
    ctx.lineTo(120, 188);
    ctx.closePath();
    ctx.fillStyle = '#FFF7DB';
    ctx.fill();
    ctx.strokeStyle = 'rgba(180,100,0,.4)';
    ctx.lineWidth = 1;
    ctx.stroke();
  });
  if (state.act === 'belly') {
    const p = partPhase(state, now, 'belly');
    if (p > 0) {
      burst(ctx, p, 120, 190, { count: 9, colors: ['#8DF6FF', '#FF9CE4', '#FFFFFF', '#FFE36B'], dist: 42, size: 3, shape: 'star', seed: 101 });
    }
  }

  // --- Front half of orbit ring + orbs --------------
  ctx.save();
  ctx.translate(120, 158);
  ctx.rotate(ringRot);
  ctx.scale(1, ringRy / ringRx);
  ctx.strokeStyle = linGrad(ctx, -ringRx, 0, ringRx, 0, [[0, '#8DF6FF'], [0.5, '#D9C2FF'], [1, '#FF9CE4']]);
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(0, 0, ringRx, 0, Math.PI);
  ctx.stroke();
  ctx.restore();
  // orbiting orbs
  const speedBoost = 1 + kA2 * 1.6;
  for (let i = 0; i < 3; i++) {
    const a = (state.reduce ? i * 2.1 : tt * 1.25 * speedBoost) + i * (TAU / 3);
    const lx = Math.cos(a) * ringRx;
    const ly = Math.sin(a) * ringRy;
    const ox = 120 + lx * Math.cos(ringRot) - ly * Math.sin(ringRot);
    const oy = 158 + lx * Math.sin(ringRot) + ly * Math.cos(ringRot);
    const oc = ['#8DF6FF', '#FF9CE4', '#FFE36B'][i];
    glow(ctx, ox, oy, 12 + kA2 * 6, oc, 0.6);
    fillEll(ctx, ox, oy, 3.6, 3.6, '#FFFFFF', 0, oc, 1.6);
  }

  // --- Head + bolt antenna --------------------------
  withPose(ctx, 120, 148, { y: -kH * 6, rot: kH * 0.15 }, () => {
    // Bolt antenna (acc)
    withPose(ctx, 120, 64, { rot: Math.sin(tt * 2.8) * 0.07 + kA * 0.45, y: -kA * 6 }, () => {
      glow(ctx, 121, 34, 26 + kA * 18, '#8DF6FF', 0.45 + kA * 0.3);
      ctx.beginPath();
      ctx.moveTo(131, 8);
      ctx.lineTo(108, 38);
      ctx.lineTo(121, 38);
      ctx.lineTo(112, 64);
      ctx.lineTo(137, 33);
      ctx.lineTo(124, 33);
      ctx.lineTo(131, 8);
      ctx.closePath();
      ctx.fillStyle = linGrad(ctx, 108, 8, 136, 64, [[0, '#FFFBE0'], [0.45, '#FFE36B'], [1, '#F59E0B']]);
      ctx.fill();
      ctx.strokeStyle = 'rgba(150,90,0,.65)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      fillEll(ctx, 120, 64, 5, 5, radGrad(ctx, 120, 64, 1, 6, [[0, '#FFFFFF'], [0.5, '#C6A6FF'], [1, '#6A3FCB']]), 0, 'rgba(40,18,100,.5)', 1.4);
      // crackling idle arcs
      if (!state.reduce) {
        const ca = 0.25 + Math.abs(Math.sin(tt * 3.1)) * 0.35 + kA * 0.4;
        lightning(ctx, 131, 24, 146, 16 + Math.sin(tt * 7) * 4, 3, ca * 0.7, 1.8, '#8DF6FF');
        lightning(ctx, 110, 42, 96, 36 + Math.cos(tt * 6) * 4, 5, ca * 0.55, 1.6, '#FFE36B');
      }
    });

    // Neck ring
    fillEll(ctx, 120, 151, 24, 7, linGrad(ctx, 96, 144, 144, 158, [[0, '#FFB5EA'], [0.5, '#A06BF7'], [1, '#5B2AA8']]), 0, 'rgba(40,18,100,.5)', 1.6);

    // Head orb
    const headGrad = radGrad(ctx, 120, 106, 8, 82, [[0, '#FAF2FF'], [0.3, '#D3B4FF'], [0.66, '#A672F9'], [0.9, '#FF5CC8'], [1, '#6B30BE']], 98, 80);
    ellipsePath(ctx, 120, 106, 45, 44);
    ctx.fillStyle = headGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(40,18,100,.52)';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    ctx.beginPath();
    ctx.ellipse(101, 80, 14, 7.5, -0.55, 0, TAU);
    ctx.fill();
    // ear sparks
    fillEll(ctx, 76, 108, 5, 8, '#7A3FD8', 0, 'rgba(40,18,100,.5)', 1.4);
    fillEll(ctx, 164, 108, 5, 8, '#7A3FD8', 0, 'rgba(40,18,100,.5)', 1.4);

    drawFace(ctx, 120, 103, {
      mood, blink, gap: 19, rx: 7.2, ry: 9.8,
      color: '#251060', accent: '#FF9CE4', mouthColor: '#251060',
      mouthY: 18, cheekColor: '#FF9CE4', cheekA: mood === 'sleep' ? 0.16 : 0.32, lineScale: 1,
    });
  });

  // Combo? not for Volt. Act arcs: bolt -> hands when acc pressed
  if (state.act === 'acc') {
    const p = partPhase(state, now, 'acc');
    if (p > 0) {
      const a = Math.sin(p * Math.PI);
      lightning(ctx, 124, 34, 70, 186, 9, a, 2.6, '#8DF6FF');
      lightning(ctx, 124, 34, 172, 186, 13, a * 0.85, 2.2, '#FFE36B');
      burst(ctx, p, 122, 34, { count: 9, colors: ['#8DF6FF', '#FFE36B', '#FFFFFF'], dist: 40, size: 3.2, shape: 'star', seed: 111 });
    }
  }
  if (state.act === 'acc2') {
    const p = partPhase(state, now, 'acc2');
    if (p > 0) {
      ctx.save();
      ctx.strokeStyle = hexA('#8DF6FF', (1 - p) * 0.8);
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(120, 158, 36 + p * 56, 12 + p * 26, ringRot, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = hexA('#FF9CE4', (1 - p) * 0.65);
      ctx.beginPath();
      ctx.ellipse(120, 158, 24 + p * 40, 8 + p * 18, -ringRot, 0, TAU);
      ctx.stroke();
      ctx.restore();
      burst(ctx, p, 120, 158, { count: 8, colors: ['#8DF6FF', '#FF9CE4', '#FFFFFF'], dist: 54, size: 2.8, seed: 113 });
    }
  }

  // FX
  ambientSparkles(ctx, tt, 13.4, { count: 5, cx: 120, cy: 130, rx: 92, ry: 100, color: '#C6F6FF', size: 2.2 });
  if (state.dizzy) orbitStars(ctx, now, 120, 56, 34, 10, ['#8DF6FF', '#FF9CE4', '#FFE36B'], 3, 3.6);
  if (state.sleep) drawZzz(ctx, tt, 0.85, '#7E6BC4');

  ctx.restore();
}

// ---------------------------------------------------------------------------
// L6 — Nova "Luma": hooded cosmic navigator with crescent halo, ribbon cape,
// star brooch, astrolabe belly core and pointed boots.
// ---------------------------------------------------------------------------
export function drawNova(ctx, state, now) {
  const tt = state.reduce ? 0 : now / 1000;
  const float = Math.sin(tt * 1.9) * 3.2;
  const breathe = Math.sin(tt * 1.9 - 0.4) * 0.012;
  const blink = state.reduce ? 0 : blinkAt(now, 1.7);
  const kH = partK(state, now, 'head');
  const kB = partK(state, now, 'belly');
  const kHL = partK(state, now, 'handL');
  const kHR = partK(state, now, 'handR');
  const kFL = partK(state, now, 'footL');
  const kFR = partK(state, now, 'footR');
  const kA = partK(state, now, 'acc');
  const kA2 = partK(state, now, 'acc2');
  const kA3 = partK(state, now, 'acc3');
  const mood = faceMood(state);
  const dzwob = state.dizzy && !state.reduce ? Math.sin(tt * 11) * 0.085 : 0;
  const hoverLift = state.hover && !state.reduce ? -3 + Math.sin(tt * 7) * 1.3 : 0;

  groundShadow(ctx, 120, 244, 50 - float, 9, 0.22);

  ctx.save();
  ctx.translate(0, float + hoverLift);
  ctx.translate(120, 236);
  ctx.rotate(dzwob);
  ctx.scale(1 + breathe, 1 - breathe);
  ctx.translate(-120, -236);

  // --- Cape (acc) behind body -----------------------
  const capeWave = Math.sin(tt * 2.4) * 5;
  const capeFlare = kA * 18;
  const capeLift = kA * 14;
  const capePath = () => {
    ctx.beginPath();
    ctx.moveTo(88, 144);
    ctx.bezierCurveTo(72, 158, 58, 186, 50 - capeFlare * 0.4, 226 - capeLift - capeFlare * 0.3);
    ctx.quadraticCurveTo(66 - capeFlare * 0.5, 234 - capeLift + capeWave, 84, 226 + capeWave * 0.5);
    ctx.quadraticCurveTo(102, 234, 120, 228 + capeWave * 0.3);
    ctx.quadraticCurveTo(138, 234, 156, 226 + capeWave * 0.5);
    ctx.quadraticCurveTo(174 + capeFlare * 0.5, 234 - capeLift + capeWave, 190 + capeFlare * 0.4, 226 - capeLift - capeFlare * 0.3);
    ctx.bezierCurveTo(182, 186, 168, 158, 152, 144);
    ctx.closePath();
  };
  // glow behind cape
  glow(ctx, 120, 200, 72, '#36D6E8', 0.16 + kA * 0.16);
  capePath();
  ctx.fillStyle = linGrad(ctx, 120, 144, 120, 236, [[0, '#3B47C9'], [0.4, '#2A7FE0'], [0.78, '#22B8CF'], [1, '#1E6FB8']]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(16,32,96,.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // gold trim along the cape bottom
  ctx.save();
  ctx.strokeStyle = hexA('#FFD86B', 0.85);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(52 - capeFlare * 0.4, 222 - capeLift - capeFlare * 0.3);
  ctx.quadraticCurveTo(66 - capeFlare * 0.5, 230 - capeLift + capeWave, 84, 222 + capeWave * 0.5);
  ctx.quadraticCurveTo(102, 230, 120, 224 + capeWave * 0.3);
  ctx.quadraticCurveTo(138, 230, 156, 222 + capeWave * 0.5);
  ctx.quadraticCurveTo(174 + capeFlare * 0.5, 230 - capeLift + capeWave, 188 + capeFlare * 0.4, 222 - capeLift - capeFlare * 0.3);
  ctx.stroke();
  ctx.restore();
  // embroidered stars on the cape
  const capeStars = [[70, 188], [60, 212], [86, 210], [170, 188], [180, 212], [154, 210], [100, 220], [140, 220]];
  for (let i = 0; i < capeStars.length; i++) {
    const [sx, sy] = capeStars[i];
    const liftY = sy > 195 ? -capeLift * (sy > 208 ? 0.8 : 0.4) : 0;
    const tw = 0.5 + 0.5 * Math.sin(tt * 2.2 + i * 1.7);
    ctx.globalAlpha = 0.55 + tw * 0.45;
    fillStar(ctx, sx + Math.sin(tt * 2 + i) * 2, sy + liftY + capeWave * (sy > 200 ? 0.4 : 0.15), 3.2 + tw * 1.2, 1.4, 5, tt * 0.3 + i, i % 3 === 0 ? '#FFE36B' : '#B6FBFF');
  }
  ctx.globalAlpha = 1;
  if (state.act === 'acc') {
    const p = partPhase(state, now, 'acc');
    if (p > 0) {
      burst(ctx, p, 56, 198, { count: 7, colors: ['#FFE36B', '#B6FBFF', '#FFFFFF'], dist: 34, size: 3, shape: 'star', seed: 121 });
      burst(ctx, p, 184, 198, { count: 7, colors: ['#FFE36B', '#B6FBFF', '#FFFFFF'], dist: 34, size: 3, shape: 'star', seed: 123 });
    }
  }

  // --- Pointed boots -------------------------------
  for (const [side, kF, fx] of [[-1, kFL, 100], [1, kFR, 140]]) {
    withPose(ctx, fx, 227, { y: -kF * 8 }, () => {
      ctx.beginPath();
      ctx.moveTo(fx - side * 14, 222);
      ctx.quadraticCurveTo(fx + side * 2, 218, fx + side * 17, 226);
      ctx.quadraticCurveTo(fx + side * 20, 236, fx + side * 4, 238);
      ctx.quadraticCurveTo(fx - side * 12, 238, fx - side * 14, 222);
      ctx.closePath();
      ctx.fillStyle = linGrad(ctx, fx - 15, 220, fx + 15, 240, [[0, '#8FF0F4'], [0.5, '#2F9FE8'], [1, '#1B4BB8']]);
      ctx.fill();
      ctx.strokeStyle = 'rgba(16,32,96,.55)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      fillEll(ctx, fx + side * 4, 228, 5, 2.4, 'rgba(255,255,255,.55)');
      strokeLine(ctx, fx - side * 12, 236, fx + side * 12, 238, hexA('#FFD86B', 0.85), 2.2);
    });
  }

  // --- Flowing robe body ---------------------------
  const robePath = () => {
    ctx.beginPath();
    ctx.moveTo(90, 146);
    ctx.quadraticCurveTo(80, 180, 76, 222);
    ctx.quadraticCurveTo(96, 231, 120, 228);
    ctx.quadraticCurveTo(144, 231, 164, 222);
    ctx.quadraticCurveTo(160, 180, 150, 146);
    ctx.closePath();
  };
  robePath();
  ctx.fillStyle = radGrad(ctx, 120, 182, 8, 84, [[0, '#E8FBFF'], [0.28, '#8BE9F2'], [0.62, '#3B9FEB'], [0.86, '#3552CC'], [1, '#232E92']], 100, 156);
  ctx.fill();
  ctx.strokeStyle = 'rgba(16,32,96,.55)';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  // front panel
  ctx.save();
  robePath();
  ctx.clip();
  ctx.fillStyle = 'rgba(214,252,255,.32)';
  ctx.beginPath();
  ctx.moveTo(104, 148);
  ctx.quadraticCurveTo(96, 186, 98, 230);
  ctx.lineTo(142, 230);
  ctx.quadraticCurveTo(144, 186, 136, 148);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // gold belt
  fillRound(ctx, 88, 164, 64, 7, 3.5, linGrad(ctx, 88, 164, 152, 171, [[0, '#FFF2B8'], [0.5, '#FFD86B'], [1, '#C98A14']]), 'rgba(140,90,0,.5)', 1.4);
  fillStar(ctx, 120, 167.5, 5.5, 2.4, 5, -Math.PI / 2, '#FFF7DB', 'rgba(140,90,0,.5)', 1);

  // Astrolabe belly core
  const bSpin = state.reduce ? 0 : tt * 0.8 + kB * 5;
  const bScale = 1 + kB * 0.18 + Math.sin(tt * 2.6) * 0.025;
  withPose(ctx, 120, 189, { sx: bScale, sy: bScale }, () => {
    glow(ctx, 120, 189, 34, '#7DF5FF', 0.36 + kB * 0.3);
    fillEll(ctx, 120, 189, 20, 20, radGrad(ctx, 120, 189, 2, 22, [[0, '#1F2E94'], [0.7, '#141F6E'], [1, '#3B47C9']], 114, 183), 0, 'rgba(10,16,70,.65)', 2);
    // rotating astrolabe ring
    ctx.save();
    ctx.translate(120, 189);
    ctx.rotate(bSpin);
    ctx.strokeStyle = hexA('#FFD86B', 0.85);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 8, 0, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = hexA('#8DF6FF', 0.75);
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 16, 0, 0, TAU);
    ctx.stroke();
    fillStar(ctx, 0, 0, 8.5, 3.6, 5, 0, linGrad(ctx, -8, -8, 8, 8, [[0, '#FFF7DB'], [0.5, '#FFE36B'], [1, '#F59E0B']]), 'rgba(140,90,0,.6)', 1.2);
    fillEll(ctx, 0, 0, 2.6, 2.6, '#B6FBFF');
    ctx.restore();
  });
  if (state.act === 'belly') {
    const p = partPhase(state, now, 'belly');
    if (p > 0) burst(ctx, p, 120, 189, { count: 9, colors: ['#FFE36B', '#B6FBFF', '#FFFFFF'], dist: 42, size: 3.2, shape: 'star', seed: 131 });
  }

  // Star brooch (acc3) at the collar
  withPose(ctx, 120, 152, { rot: (state.reduce ? 0 : Math.sin(tt * 1.4) * 0.16) + kA3 * 3.2, sx: 1 + kA3 * 0.16, sy: 1 + kA3 * 0.16, y: -kA3 * 5 }, () => {
    glow(ctx, 120, 152, 22 + kA3 * 14, '#FFE36B', 0.5);
    twoPointStar(ctx, 120, 152, 13, linGrad(ctx, 108, 140, 132, 164, [[0, '#FFFBE0'], [0.5, '#FFE36B'], [1, '#F59E0B']]), 'rgba(140,90,0,.65)', -Math.PI / 2);
    fillEll(ctx, 120, 152, 4.2, 4.2, radGrad(ctx, 120, 152, 0.5, 5, [[0, '#FFFFFF'], [0.5, '#8DF6FF'], [1, '#2B8CF0']]), 0, 'rgba(10,50,110,.5)', 1);
  });
  if (state.act === 'acc3') {
    const p = partPhase(state, now, 'acc3');
    if (p > 0) burst(ctx, p, 120, 150, { count: 8, colors: ['#FFE36B', '#FFB5D3', '#FFFFFF'], dist: 34, size: 3, shape: 'star', seed: 133 });
  }

  // --- Sleeve hands --------------------------------
  for (const [side, kArm] of [[-1, kHL], [1, kHR]]) {
    const rot = side * -kArm * 0.95 + Math.sin(tt * 1.9 + side) * 0.05;
    withPose(ctx, side < 0 ? 92 : 148, 160, { rot }, () => {
      const hx = side < 0 ? 72 : 168;
      const hy = 193;
      limb(ctx, side < 0 ? 92 : 148, 162, hx, hy - 4, 13, '#3B8FE8', '#9AE9F8', 'rgba(16,32,96,.5)');
      // gold cuff
      fillRound(ctx, hx - 8, hy - 12, 16, 6, 3, linGrad(ctx, hx - 8, hy - 12, hx + 8, hy - 6, [[0, '#FFF2B8'], [0.5, '#FFD86B'], [1, '#C98A14']]), 'rgba(140,90,0,.5)', 1.2);
      fillEll(ctx, hx, hy, 11, 11, radGrad(ctx, hx, hy, 2, 13, [[0, '#F2FEFF'], [0.5, '#7FD8F0'], [1, '#2B6FD4']], hx - 3.5, hy - 3.8), 0, 'rgba(16,32,96,.5)', 1.7);
      fillEll(ctx, hx - 3, hy - 3.6, 3, 2, 'rgba(255,255,255,.7)');
      if (kArm > 0.05 && !state.reduce) {
        const p = partPhase(state, now, side < 0 ? 'handL' : 'handR');
        if (p > 0) burst(ctx, p, hx, hy - 6, { count: 5, colors: ['#FFE36B', '#B6FBFF', '#FFFFFF'], dist: 26, size: 2.6, shape: 'star', seed: side < 0 ? 141 : 143 });
      }
    });
  }

  // --- Hooded head ---------------------------------
  withPose(ctx, 120, 148, { y: -kH * 6, rot: kH * 0.15 }, () => {
    // hood shape
    const hoodGrad = radGrad(ctx, 120, 102, 10, 92, [[0, '#B6FBFF'], [0.3, '#48C8E8'], [0.68, '#3A73DA'], [1, '#2430A2']], 100, 72);
    ctx.beginPath();
    ctx.moveTo(73, 144);
    ctx.bezierCurveTo(66, 92, 88, 60, 120, 52);
    ctx.bezierCurveTo(152, 60, 174, 92, 167, 144);
    ctx.quadraticCurveTo(150, 160, 120, 158);
    ctx.quadraticCurveTo(90, 160, 73, 144);
    ctx.closePath();
    ctx.fillStyle = hoodGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(16,32,96,.58)';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    // hood peak sheen
    ctx.fillStyle = 'rgba(255,255,255,.32)';
    ctx.beginPath();
    ctx.ellipse(101, 76, 12, 18, 0.5, 0, TAU);
    ctx.fill();
    // hood gold rim
    ctx.save();
    ctx.strokeStyle = hexA('#FFD86B', 0.85);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(80, 138);
    ctx.bezierCurveTo(76, 98, 94, 68, 120, 61);
    ctx.bezierCurveTo(146, 68, 164, 98, 160, 138);
    ctx.stroke();
    ctx.restore();
    // hanging star charms
    for (const side of [-1, 1]) {
      const cx = 120 + side * 37;
      strokeLine(ctx, cx, 130, cx + side * 2 + Math.sin(tt * 2 + side) * 2, 140, hexA('#FFD86B', 0.9), 1.8);
      fillStar(ctx, cx + side * 2 + Math.sin(tt * 2 + side) * 2, 143, 4.6, 2, 5, Math.sin(tt * 2 + side) * 0.4, '#FFE36B', 'rgba(140,90,0,.55)', 1);
    }

    // Inner face oval
    const faceGrad = radGrad(ctx, 120, 108, 6, 48, [[0, '#FFFFFF'], [0.5, '#D7F8FD'], [1, '#8FD8F0']], 108, 92);
    ellipsePath(ctx, 120, 108, 34, 36);
    ctx.fillStyle = faceGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(16,32,96,.45)';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    drawFace(ctx, 120, 109, {
      mood, blink, gap: 19, rx: 7.4, ry: 10,
      color: '#16276E', accent: '#36D6FF', mouthColor: '#16276E',
      mouthY: 19, cheekColor: '#FF9CC8', cheekA: mood === 'sleep' ? 0.16 : 0.34, lineScale: 1,
    });
    // forehead star mark
    fillStar(ctx, 120, 84, 4.4, 1.9, 4, -Math.PI / 2, hexA('#FFE36B', 0.95));
  });

  // --- Crescent halo (acc2) ------------------------
  withPose(ctx, 120, 36, {
    y: Math.sin(tt * 2.3) * 2.4 - kA2 * 6,
    rot: Math.sin(tt * 1.3) * 0.12 + kA2 * TAU,
    sx: 1 + kA2 * 0.14, sy: 1 + kA2 * 0.14,
  }, () => {
    glow(ctx, 120, 34, 34 + kA2 * 20, '#FFE36B', 0.5 + kA2 * 0.3);
    ctx.beginPath();
    ctx.arc(120, 34, 19, 0.42 * Math.PI, 1.58 * Math.PI, false);
    ctx.arc(128, 28, 15.5, 1.4 * Math.PI, 0.6 * Math.PI, true);
    ctx.closePath();
    ctx.fillStyle = linGrad(ctx, 104, 16, 136, 52, [[0, '#FFFBE0'], [0.45, '#FFE36B'], [1, '#F0A50F']]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(150,90,0,.55)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    // little orbiting star beside halo
    const sa = tt * 1.8;
    fillStar(ctx, 120 + Math.cos(sa) * 25, 34 + Math.sin(sa) * 8, 4.2, 1.8, 5, sa * 2, '#B6FBFF', 'rgba(20,110,140,.35)', 0.8);
  });
  if (state.act === 'acc2') {
    const p = partPhase(state, now, 'acc2');
    if (p > 0) burst(ctx, p, 120, 34, { count: 10, colors: ['#FFE36B', '#B6FBFF', '#FFFFFF'], dist: 40, size: 3.2, shape: 'star', seed: 151 });
  }

  // --- Shooting star FX ----------------------------
  if (!state.reduce) {
    const period = 5.6;
    const sp = ((tt % period) / period);
    if (sp < 0.22) {
      const q = sp / 0.22;
      const sx = 204 - q * 76;
      const sy = 26 + q * 64;
      const g = linGrad(ctx, sx, sy, sx + 26, sy - 22, [[0, 'rgba(255,255,255,.9)'], [1, 'rgba(255,227,107,0)']]);
      ctx.save();
      ctx.strokeStyle = g;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 26, sy - 22);
      ctx.stroke();
      ctx.restore();
      fillStar(ctx, sx, sy, 4.6 + Math.sin(q * Math.PI) * 2.4, 2, 4, q * 2, '#FFFFFF');
    }
  }
  ambientSparkles(ctx, tt, 17.2, { count: 7, cx: 120, cy: 130, rx: 96, ry: 104, color: '#FFE9A8', size: 2.3 });
  if (state.dizzy) orbitStars(ctx, now, 120, 52, 36, 10, ['#FFE36B', '#B6FBFF', '#FFB5D3'], 3, 3.5);
  if (state.sleep) drawZzz(ctx, tt, 0.85, '#5C78C8');

  ctx.restore();
}

// ---------------------------------------------------------------------------
// L7 — Titan "Bastion": massive gentle bronze golem with huge pauldrons,
// exhaust stacks, furnace core and giant fists.
// ---------------------------------------------------------------------------
export function drawTitan(ctx, state, now) {
  const tt = state.reduce ? 0 : now / 1000;
  const bob = Math.sin(tt * 1.35) * 2.2;
  const breathe = Math.sin(tt * 1.35 - 0.4) * 0.018;
  const blink = state.reduce ? 0 : blinkAt(now, 2.6);
  const kH = partK(state, now, 'head');
  const kB = partK(state, now, 'belly');
  const kHL = partK(state, now, 'handL');
  const kHR = partK(state, now, 'handR');
  const kFL = partK(state, now, 'footL');
  const kFR = partK(state, now, 'footR');
  const kA = partK(state, now, 'acc');
  const kA2 = partK(state, now, 'acc2');
  const mood = faceMood(state);
  const dzwob = state.dizzy && !state.reduce ? Math.sin(tt * 9) * 0.075 : 0;
  const hoverLift = state.hover && !state.reduce ? -3 + Math.sin(tt * 6.5) * 1.4 : 0;
  const flicker = 0.72 + Math.sin(tt * 6.4) * 0.13 + Math.sin(tt * 10.9) * 0.08;
  const heat = state.sleep ? 0.4 : 1;

  groundShadow(ctx, 120, 248, 62 - Math.abs(bob), 11, 0.3);

  ctx.save();
  ctx.translate(0, bob + hoverLift);
  ctx.translate(120, 242);
  ctx.rotate(dzwob);
  ctx.scale(1 + breathe, 1 - breathe);
  ctx.translate(-120, -242);

  // --- Exhaust stacks (acc) behind shoulders --------
  for (const [side, sx] of [[-1, 82], [1, 158]]) {
    withPose(ctx, sx, 104, { rot: side * Math.sin(tt * 1.5) * 0.02 + side * kA * 0.08, y: -kA * 3 }, () => {
      fillRound(ctx, sx - 7, 62, 14, 48, 4, linGrad(ctx, sx - 7, 62, sx + 7, 62, [[0, '#5A504C'], [0.35, '#C9C2BC'], [0.7, '#7A6A60'], [1, '#3E332E']]), 'rgba(40,24,14,.6)', 1.8);
      fillRound(ctx, sx - 11, 52, 22, 11, 4, linGrad(ctx, sx - 11, 52, sx + 11, 52, [[0, '#8A7A70'], [0.4, '#EDE6DF'], [1, '#5A4A42']]), 'rgba(40,24,14,.6)', 1.8);
      fillRound(ctx, sx - 8, 76, 16, 5, 2.5, 'rgba(50,34,24,.5)');
      fillRound(ctx, sx - 8, 92, 16, 5, 2.5, 'rgba(50,34,24,.5)');
      // ember-inside pipe
      glow(ctx, sx, 56, 15 + kA * 12, '#FFB347', 0.35 + flicker * 0.22 * heat);
      fillEll(ctx, sx, 57, 8, 2.6, '#3A2418');
      // smoke puffs
      if (!state.reduce) {
        for (let i = 0; i < 3; i++) {
          const ph = ((tt * 0.4 + i / 3 + (side > 0 ? 0.18 : 0)) % 1);
          const px = sx + Math.sin(ph * 4.6 + i + side) * 8 + side * 3;
          const py = 48 - ph * 40;
          ctx.globalAlpha = (1 - ph) * (0.42 + kA * 0.35);
          fillEll(ctx, px, py, 5 + ph * 8, 5 + ph * 8, 'rgba(226,214,200,.8)');
        }
        ctx.globalAlpha = 1;
      }
    });
  }
  if (state.act === 'acc') {
    const p = partPhase(state, now, 'acc');
    if (p > 0) {
      burst(ctx, p, 82, 46, { count: 7, colors: ['#FFB347', '#FFE075', '#FFF3D6'], dist: 36, size: 3.2, seed: 161 });
      burst(ctx, p, 158, 46, { count: 7, colors: ['#FFB347', '#FFE075', '#FFF3D6'], dist: 36, size: 3.2, seed: 163 });
    }
  }

  // --- Feet ----------------------------------------
  for (const [fx, kF] of [[96, kFL], [144, kFR]]) {
    withPose(ctx, fx, 228, { y: -kF * 7 }, () => {
      fillRound(ctx, fx - 21, 226, 42, 21, 9, linGrad(ctx, fx - 21, 226, fx + 21, 247, [[0, '#F2B25C'], [0.45, '#C47A2C'], [1, '#6E3E18']]), 'rgba(50,26,10,.6)', 2);
      fillRound(ctx, fx - 23, 240, 46, 7, 3.5, '#3C2A1E');
      fillRound(ctx, fx - 18, 229, 16, 5, 2.5, 'rgba(255,240,200,.45)');
      fillEll(ctx, fx - (fx < 120 ? 0 : 0), 232, 3.2, 3.2, '#FFE075', 0, 'rgba(80,40,0,.5)', 1);
    });
  }

  // --- Giant arms + fists --------------------------
  for (const [side, kArm] of [[-1, kHL], [1, kHR]]) {
    const rot = side * -kArm * 0.8 + Math.sin(tt * 1.35 + side * 0.7) * 0.03;
    withPose(ctx, side < 0 ? 78 : 162, 156, { rot }, () => {
      const fx = side < 0 ? 48 : 192;
      const fy = 206;
      limb(ctx, side < 0 ? 78 : 162, 160, fx, fy - 4, 25, '#C47A2C', '#FFD58A', 'rgba(50,26,10,.62)');
      // elbow band
      fillRound(ctx, side < 0 ? 58 : 160, 178, 22, 7, 3.5, 'rgba(60,36,18,.55)');
      // huge stone fist
      glow(ctx, fx, fy, 30 + kArm * 16, '#FFB347', 0.16 + kArm * 0.25);
      fillEll(ctx, fx, fy, 20, 19, radGrad(ctx, fx, fy, 3, 24, [[0, '#FFE9BD'], [0.4, '#EFA24B'], [0.8, '#B3661F'], [1, '#6E3A14']], fx - 6, fy - 7), 0, 'rgba(50,26,10,.62)', 2.2);
      fillEll(ctx, fx - 6, fy - 7, 6, 3.6, 'rgba(255,255,255,.5)');
      // knuckle plates
      for (let i = -1; i <= 1; i++) {
        fillRound(ctx, fx + i * 9 - 4, fy + 7, 8, 5, 2.2, linGrad(ctx, fx + i * 9 - 4, fy + 7, fx + i * 9 + 4, fy + 12, [[0, '#FFE075'], [1, '#C98A14']]), 'rgba(80,40,0,.5)', 1);
      }
      if (kArm > 0.05 && !state.reduce) {
        const p = partPhase(state, now, side < 0 ? 'handL' : 'handR');
        ctx.save();
        ctx.strokeStyle = hexA('#FFE075', (1 - p) * 0.75);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(fx, fy, 24 + p * 18, 0, TAU);
        ctx.stroke();
        ctx.restore();
      }
    });
  }

  // --- Barrel torso ---------------------------------
  const torsoGrad = radGrad(ctx, 120, 178, 10, 100, [[0, '#FFE7B5'], [0.28, '#F0AE57'], [0.62, '#C47829'], [0.86, '#8A4E1E'], [1, '#5A2F12']], 96, 144);
  ellipsePath(ctx, 120, 178, 53, 47);
  ctx.fillStyle = torsoGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(50,26,10,.62)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.28)';
  ctx.beginPath();
  ctx.ellipse(92, 150, 16, 9, -0.5, 0, TAU);
  ctx.fill();
  // chest plate seams and rivets
  ctx.save();
  ellipsePath(ctx, 120, 178, 53, 47);
  ctx.clip();
  ctx.strokeStyle = 'rgba(70,38,14,.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(84, 158);
  ctx.quadraticCurveTo(120, 172, 156, 158);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(88, 200);
  ctx.quadraticCurveTo(120, 214, 152, 200);
  ctx.stroke();
  ctx.restore();
  for (const [rx, ry] of [[82, 166], [158, 166], [86, 196], [154, 196]]) {
    fillEll(ctx, rx, ry, 3.4, 3.4, radGrad(ctx, rx, ry, 0.5, 4, [[0, '#FFF0C2'], [0.6, '#C98A3A'], [1, '#6E3E18']], rx - 1, ry - 1), 0, 'rgba(50,26,10,.5)', 1.2);
  }

  // Furnace core belly
  const bScale = 1 + kB * 0.16 + Math.sin(tt * 1.5) * 0.02;
  withPose(ctx, 120, 180, { sx: bScale, sy: bScale }, () => {
    glow(ctx, 120, 180, 46 + kB * 18, '#FF9A3D', (0.3 + flicker * 0.22) * heat + kB * 0.22);
    fillEll(ctx, 120, 180, 25, 25, radGrad(ctx, 120, 180, 6, 26, [[0, '#5A4A42'], [0.7, '#332A26'], [1, '#1C1614']], 113, 171), 0, 'rgba(30,18,12,.75)', 2.4);
    fillEll(ctx, 120, 180, 18, 18, radGrad(ctx, 120, 180, 1, 20, [[0, '#FFFBE0'], [0.32, '#FFD45C'], [0.62, '#FF8A2B'], [1, '#C9321B']], 120, 178 + (1 - flicker) * 3), 0, 'rgba(70,26,8,.6)', 1.6);
    // inner bright blob
    ctx.save();
    ctx.globalAlpha = 0.5 + flicker * 0.4;
    fillEll(ctx, 118, 176, 8, 6.5, '#FFFBE0');
    ctx.restore();
    // iron rim bolts
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.4;
      fillEll(ctx, 120 + Math.cos(a) * 21.5, 180 + Math.sin(a) * 21.5, 2.4, 2.4, '#D9C2A8', 0, 'rgba(30,18,12,.6)', 1);
    }
    // grate bars
    ctx.save();
    fillRound(ctx, 111, 165, 3.5, 30, 1.7, 'rgba(60,30,14,.55)');
    fillRound(ctx, 125.5, 165, 3.5, 30, 1.7, 'rgba(60,30,14,.55)');
    ctx.restore();
  });
  if (state.act === 'belly') {
    const p = partPhase(state, now, 'belly');
    if (p > 0) {
      burst(ctx, p, 120, 180, { count: 10, colors: ['#FFE075', '#FF8A2B', '#FFFBE0', '#C9321B'], dist: 48, size: 3.4, shape: 'square', seed: 171, gravity: 0.5 });
      ctx.save();
      ctx.strokeStyle = hexA('#FFB347', (1 - p) * 0.75);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(120, 180, 30 + p * 38, 28 + p * 36, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
  }

  // --- Pauldrons (acc2) ----------------------------
  for (const [side, px] of [[-1, 52], [1, 188]]) {
    withPose(ctx, side < 0 ? 86 : 154, 128, { y: -kA2 * 6, rot: side * (kA2 * 0.24 + Math.sin(tt * 1.35 + side) * 0.025) }, () => {
      const pg = radGrad(ctx, px, 139, 4, 42, [[0, '#FFF3C4'], [0.32, '#F7BE5E'], [0.68, '#D98A2B'], [1, '#8A4E1E']], px - 8, 128);
      fillEll(ctx, px, 139, 31, 25, pg, 0, 'rgba(50,26,10,.65)', 2.4);
      // rim plate
      ctx.save();
      ellipsePath(ctx, px, 139, 31, 25);
      ctx.clip();
      fillRound(ctx, px - 34, 150, 68, 16, 6, 'rgba(90,50,18,.35)');
      ctx.fillStyle = 'rgba(255,255,255,.36)';
      ctx.beginPath();
      ctx.ellipse(px - 9, 127, 13, 6, -0.35, 0, TAU);
      ctx.fill();
      ctx.restore();
      // rivets
      for (const [dx, dy] of [[-18, 132], [0, 124], [18, 132], [-12, 152], [12, 152]]) {
        fillEll(ctx, px + dx, dy, 2.4, 2.4, '#FFF0C2', 0, 'rgba(80,40,0,.55)', 1);
      }
      // emblem star
      fillStar(ctx, px, 142, 8.5, 3.6, 5, -Math.PI / 2, linGrad(ctx, px - 8, 134, px + 8, 150, [[0, '#FFFBE0'], [0.5, '#FFD45C'], [1, '#D98A2B']]), 'rgba(80,40,0,.55)', 1.2);
    });
  }
  if (state.act === 'acc2') {
    const p = partPhase(state, now, 'acc2');
    if (p > 0) {
      burst(ctx, p, 52, 132, { count: 7, colors: ['#FFE075', '#FFFFFF', '#FFB347'], dist: 36, size: 3.2, shape: 'star', seed: 173 });
      burst(ctx, p, 188, 132, { count: 7, colors: ['#FFE075', '#FFFFFF', '#FFB347'], dist: 36, size: 3.2, shape: 'star', seed: 175 });
    }
  }

  // --- Small helmet head ---------------------------
  withPose(ctx, 120, 122, { y: -kH * 5, rot: kH * 0.11 }, () => {
    // neck collar
    fillRound(ctx, 102, 118, 36, 12, 5, linGrad(ctx, 102, 118, 138, 130, [[0, '#8A5A2A'], [0.5, '#D99A48'], [1, '#6E3E18']]), 'rgba(50,26,10,.6)', 1.8);
    // dome helmet
    const hg = radGrad(ctx, 120, 94, 4, 44, [[0, '#FFF3C4'], [0.32, '#F2B25C'], [0.7, '#C47A2C'], [1, '#7A441A']], 106, 82);
    ellipsePath(ctx, 120, 94, 29, 27);
    ctx.fillStyle = hg;
    ctx.fill();
    ctx.strokeStyle = 'rgba(50,26,10,.65)';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    // crest ridge
    fillRound(ctx, 117, 66, 6, 22, 3, linGrad(ctx, 117, 66, 123, 88, [[0, '#FFE075'], [1, '#C98A14']]), 'rgba(80,40,0,.55)', 1.4);
    // brow band
    ctx.save();
    ellipsePath(ctx, 120, 94, 29, 27);
    ctx.clip();
    fillRound(ctx, 90, 80, 60, 8, 4, linGrad(ctx, 90, 80, 150, 88, [[0, '#FFE9A8'], [0.5, '#F2B25C'], [1, '#B3661F']]));
    ctx.restore();
    fillEll(ctx, 120, 84, 3.6, 3.6, '#FFFBE0', 0, 'rgba(80,40,0,.5)', 1);
    // glowing warm eyes + face
    drawFace(ctx, 120, 98, {
      mood, blink, gap: 13.5, rx: 6.2, ry: 8.2,
      color: '#3A1C08', accent: '#FFE066', mouthColor: '#3A1C08',
      mouthY: 16, cheekColor: '#FFB347', cheekA: mood === 'sleep' ? 0.14 : 0.3, lineScale: 0.95,
    });
    // ear bolts
    fillEll(ctx, 91, 98, 4.2, 5, '#D99A48', 0, 'rgba(50,26,10,.6)', 1.4);
    fillEll(ctx, 149, 98, 4.2, 5, '#D99A48', 0, 'rgba(50,26,10,.6)', 1.4);
  });

  // --- FX ------------------------------------------
  if (!state.reduce) {
    // rising core embers
    for (let i = 0; i < 4; i++) {
      const ph = ((tt * 0.28 + i * 0.26) % 1);
      const ex = 104 + hash(i * 4.1) * 32 + Math.sin(tt * 1.8 + i * 2) * 7;
      const ey = 196 - ph * 84;
      ctx.globalAlpha = (1 - ph) * 0.8 * heat;
      fillEll(ctx, ex, ey, 1.8 + (1 - ph) * 1.5, 1.8 + (1 - ph) * 1.5, i % 2 ? '#FFE075' : '#FF9A3D');
    }
    // drifting ground dust
    for (let i = 0; i < 4; i++) {
      const ph = ((tt * 0.14 + i * 0.25) % 1);
      const dx = 34 + hash(i * 6.3) * 172;
      const dy = 240 - Math.sin(ph * Math.PI) * 14;
      ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.28;
      fillEll(ctx, dx, dy, 3 + hash(i) * 2.5, 2 + hash(i + 2) * 1.5, '#E8C9A0');
    }
    ctx.globalAlpha = 1;
  }
  ambientSparkles(ctx, tt, 19.7, { count: 4, cx: 120, cy: 132, rx: 92, ry: 98, color: '#FFE0A0', size: 2.1 });
  if (state.dizzy) orbitStars(ctx, now, 120, 56, 38, 11, ['#FFE075', '#FFFFFF', '#FFB347'], 3, 3);
  if (state.sleep) drawZzz(ctx, tt, 0.85, '#C79A6A');

  ctx.restore();
}

// ---------------------------------------------------------------------------
// L8 — Admiral "Sovereign": regal porcelain-faced commander with a floating
// crown halo, layered star mantle, jeweled scepter, star brooch, gem core
// and ball gown. The most interactive robot in the fleet.
// ---------------------------------------------------------------------------
export function drawAdmiral(ctx, state, now) {
  const tt = state.reduce ? 0 : now / 1000;
  const float = Math.sin(tt * 1.8) * 2.6;
  const breathe = Math.sin(tt * 1.8 - 0.4) * 0.011;
  const blink = state.reduce ? 0 : blinkAt(now, 0.6);
  const kH = partK(state, now, 'head');
  const kB = partK(state, now, 'belly');
  const kHL = partK(state, now, 'handL');
  const kHR = partK(state, now, 'handR');
  const kFL = partK(state, now, 'footL');
  const kFR = partK(state, now, 'footR');
  const kA = partK(state, now, 'acc');
  const kA2 = partK(state, now, 'acc2');
  const kA3 = partK(state, now, 'acc3');
  const kA4 = partK(state, now, 'acc4');
  const kA5 = partK(state, now, 'acc5');
  const mood = faceMood(state);
  const kC = state.combo ? (state.reduce ? 0.8 : comboK(state, now, 2.2)) : 0;
  const pC = comboPhase(state, now, 2.2);
  const dzwob = state.dizzy && !state.reduce ? Math.sin(tt * 10) * 0.085 : 0;
  const hoverLift = state.hover && !state.reduce ? -3 + Math.sin(tt * 7) * 1.3 : 0;
  const sleepFade = state.sleep ? 0.45 : 1;
  const glint = 0.5 + 0.5 * Math.sin(tt * 2.7);

  groundShadow(ctx, 120, 244, 62 - Math.abs(float) * 1.6, 10, 0.26);

  // --- Royal combo: radiant beam + rays behind bot ---
  if (state.combo && kC > 0.02) {
    ctx.save();
    ctx.globalAlpha = 0.95;
    // rotating golden rays
    ctx.save();
    ctx.translate(120, 128);
    ctx.rotate(state.reduce ? 0.4 : tt * 0.7);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      const long = i % 2 === 0 ? 122 : 96;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a - 0.06) * 30, Math.sin(a - 0.06) * 30);
      ctx.lineTo(Math.cos(a) * long, Math.sin(a) * long);
      ctx.lineTo(Math.cos(a + 0.06) * 30, Math.sin(a + 0.06) * 30);
      ctx.closePath();
      const g = ctx.createLinearGradient(0, 0, Math.cos(a) * long, Math.sin(a) * long);
      g.addColorStop(0, hexA('#FFE36B', 0.34 * kC));
      g.addColorStop(1, hexA('#FF73B3', 0));
      ctx.fillStyle = g;
      ctx.fill();
    }
    ctx.restore();
    // vertical royal beam
    const beam = linGrad(ctx, 0, 0, 0, 236, [[0, 'rgba(255,227,107,0)'], [0.35, hexA('#FFE36B', 0.2 * kC)], [1, hexA('#FFB5D3', 0.34 * kC)]]);
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(80, 0);
    ctx.lineTo(160, 0);
    ctx.lineTo(128, 226);
    ctx.lineTo(112, 226);
    ctx.closePath();
    ctx.fill();
    // floor ring
    ctx.strokeStyle = hexA('#FFE36B', (1 - pC) * 0.75);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(120, 244, 52 + pC * 48, 10 + pC * 8, 0, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(0, float + hoverLift);
  ctx.translate(120, 240);
  ctx.rotate(dzwob);
  ctx.scale(1 + breathe, 1 - breathe);
  ctx.translate(-120, -240);

  // --- Deep royal back cape -------------------------
  ctx.beginPath();
  ctx.moveTo(94, 144);
  ctx.bezierCurveTo(74, 158, 58, 190, 50, 228);
  ctx.quadraticCurveTo(86, 238, 120, 230);
  ctx.quadraticCurveTo(154, 238, 190, 228);
  ctx.bezierCurveTo(182, 190, 166, 158, 146, 144);
  ctx.closePath();
  ctx.fillStyle = linGrad(ctx, 120, 146, 120, 236, [[0, '#7A2A86'], [0.45, '#A8328F'], [1, '#5A1A6E']]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,14,64,.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // inner back lining glow
  ctx.save();
  ctx.globalAlpha = 0.4 + kC * 0.3;
  fillEll(ctx, 120, 196, 36, 32, radGrad(ctx, 120, 196, 2, 40, [[0, hexA('#FFB5D3', 0.6)], [1, hexA('#FFB5D3', 0)]]));
  ctx.restore();

  // --- Orbiting royal sparkles (back layer) --------
  ambientSparkles(ctx, tt, 23.3, { count: 8, cx: 120, cy: 136, rx: 92, ry: 102, color: '#FFE9A8', size: 2.4 * sleepFade });

  // --- Feet (royal boots) --------------------------
  for (const [fx, kF, side] of [[96, kFL, -1], [144, kFR, 1]]) {
    withPose(ctx, fx, 228, { y: -kF * 7 }, () => {
      ctx.beginPath();
      ctx.moveTo(fx - 13, 226);
      ctx.quadraticCurveTo(fx + side * 2, 222, fx + side * 15, 230);
      ctx.quadraticCurveTo(fx + side * 16, 240, fx + side * 2, 242);
      ctx.quadraticCurveTo(fx - 13, 242, fx - 13, 226);
      ctx.closePath();
      ctx.fillStyle = linGrad(ctx, fx - 14, 224, fx + 14, 242, [[0, '#FFF1F7'], [0.5, '#FFB5D3'], [1, '#C24C93']]);
      ctx.fill();
      ctx.strokeStyle = 'rgba(110,32,84,.55)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      fillRound(ctx, fx + side * 4 - 7, 234, 14, 5, 2.5, linGrad(ctx, fx - 4, 234, fx + 10, 239, [[0, '#FFFBE0'], [0.5, '#FFD45C'], [1, '#D99A1F']]), 'rgba(140,90,0,.5)', 1);
      fillEll(ctx, fx - side * 4, 229, 4, 2, 'rgba(255,255,255,.65)');
      if (kF > 0.05 && !state.reduce) {
        const p = partPhase(state, now, side < 0 ? 'footL' : 'footR');
        burst(ctx, p, fx, 240, { count: 5, colors: ['#FFE36B', '#FFB5D3', '#FFFFFF'], dist: 22, size: 2.4, shape: 'star', seed: side < 0 ? 181 : 183 });
      }
    });
  }

  // --- Gown -----------------------------------------
  const gownPath = () => {
    ctx.beginPath();
    ctx.moveTo(94, 146);
    ctx.quadraticCurveTo(78, 180, 66, 223);
    ctx.quadraticCurveTo(84, 232, 96, 226);
    ctx.quadraticCurveTo(108, 233, 120, 227);
    ctx.quadraticCurveTo(132, 233, 144, 226);
    ctx.quadraticCurveTo(156, 232, 174, 223);
    ctx.quadraticCurveTo(162, 180, 146, 146);
    ctx.closePath();
  };
  gownPath();
  ctx.fillStyle = radGrad(ctx, 120, 186, 8, 88, [[0, '#FFD3E8'], [0.26, '#FF8FC4'], [0.58, '#E053A0'], [0.84, '#A13690'], [1, '#6E2478']], 104, 152);
  ctx.fill();
  ctx.strokeStyle = 'rgba(96,24,80,.6)';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  // gown folds + central panel
  ctx.save();
  gownPath();
  ctx.clip();
  // central lighter panel
  ctx.fillStyle = 'rgba(255,224,240,.34)';
  ctx.beginPath();
  ctx.moveTo(104, 148);
  ctx.quadraticCurveTo(94, 188, 98, 232);
  ctx.lineTo(142, 232);
  ctx.quadraticCurveTo(146, 188, 136, 148);
  ctx.closePath();
  ctx.fill();
  // fold shading
  ctx.strokeStyle = 'rgba(96,24,80,.3)';
  ctx.lineWidth = 2;
  for (const [x0, x1] of [[102, 84], [112, 106], [128, 134], [138, 156]]) {
    ctx.beginPath();
    ctx.moveTo(x0, 164);
    ctx.quadraticCurveTo((x0 + x1) / 2, 196, x1, 228);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,.28)';
  ctx.beginPath();
  ctx.ellipse(94, 186, 8, 26, 0.16, 0, TAU);
  ctx.fill();
  ctx.restore();
  // gold scalloped hem
  ctx.save();
  ctx.strokeStyle = linGrad(ctx, 64, 226, 176, 232, [[0, '#FFF8D8'], [0.5, '#FFD45C'], [1, '#D99A1F']]);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(68, 223);
  ctx.quadraticCurveTo(84, 230, 96, 224);
  ctx.quadraticCurveTo(108, 231, 120, 225);
  ctx.quadraticCurveTo(132, 231, 144, 224);
  ctx.quadraticCurveTo(156, 230, 172, 223);
  ctx.stroke();
  ctx.restore();
  // embroidered gown stars
  const gownStars = [[84, 206], [156, 206], [102, 216], [138, 216], [120, 214], [92, 188], [148, 188]];
  for (let i = 0; i < gownStars.length; i++) {
    const [sx, sy] = gownStars[i];
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(tt * 2 + i * 1.3));
    ctx.globalAlpha = tw * (0.6 + 0.4 * sleepFade);
    fillStar(ctx, sx, sy, 3.4 + tw * 1.2, 1.4, 5, tt * 0.25 + i, i % 2 ? '#FFF8D8' : '#FFD45C');
  }
  ctx.globalAlpha = 1;

  // --- Layer-ed star mantle sides (acc3 / acc4) -----
  for (const side of [-1, 1]) {
    const kM = side < 0 ? kA3 : kA4;
    const flare = Math.sin(tt * 1.8 + side * 1.1) * 0.025 + kM * 0.3 + kC * 0.14;
    ctx.save();
    if (side > 0) {
      ctx.translate(240, 0);
      ctx.scale(-1, 1);
    }
    withPose(ctx, 94, 148, { rot: flare, y: -kM * 4 }, () => {
      // mantle wing (left-side coordinates, mirrored for right)
      ctx.beginPath();
      ctx.moveTo(100, 142);
      ctx.bezierCurveTo(80, 122, 54, 120, 44, 140);
      ctx.bezierCurveTo(32, 162, 38, 192, 54, 206);
      ctx.bezierCurveTo(68, 198, 76, 178, 86, 158);
      ctx.closePath();
      ctx.fillStyle = linGrad(ctx, 46, 126, 86, 202, [[0, '#FFC2DE'], [0.34, '#F46AB2'], [0.72, '#C0348F'], [1, '#7A2478']]);
      ctx.fill();
      ctx.strokeStyle = 'rgba(96,24,80,.65)';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      // gold trim along outer edge
      ctx.save();
      ctx.strokeStyle = linGrad(ctx, 40, 130, 70, 204, [[0, '#FFF8D8'], [0.5, '#FFD45C'], [1, '#D99A1F']]);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(98, 142);
      ctx.bezierCurveTo(80, 123, 56, 121, 46, 140);
      ctx.bezierCurveTo(35, 161, 40, 190, 54, 203);
      ctx.stroke();
      ctx.restore();
      // inner satin highlight
      ctx.fillStyle = 'rgba(255,255,255,.3)';
      ctx.beginPath();
      ctx.ellipse(62, 150, 12, 6, -0.5, 0, TAU);
      ctx.fill();
      // embroidered mantle stars
      const ms = [[56, 144], [48, 166], [54, 188], [66, 174], [74, 154]];
      for (let i = 0; i < ms.length; i++) {
        const [sx, sy] = ms[i];
        const tw = 0.5 + 0.5 * Math.abs(Math.sin(tt * 2.2 + i * 1.6 + side));
        ctx.globalAlpha = 0.65 + tw * 0.35;
        fillStar(ctx, sx, sy, 3.2 + tw * 1.3, 1.4, 5, tt * 0.2 + i, i % 2 ? '#FFF8D8' : '#FFD45C', 'rgba(140,90,0,.35)', 0.7);
      }
      ctx.globalAlpha = 1;
    });
    ctx.restore();
    if (state.act === (side < 0 ? 'acc3' : 'acc4')) {
      const p = partPhase(state, now, side < 0 ? 'acc3' : 'acc4');
      if (p > 0) {
        burst(ctx, p, side < 0 ? 58 : 182, 160, {
          count: 8, colors: ['#FFE36B', '#FFB5D3', '#FFFFFF'], dist: 36, size: 3.2, shape: 'star', seed: side < 0 ? 191 : 193,
        });
      }
    }
  }

  // --- Belly gem core ------------------------------
  const bScale = 1 + kB * 0.16 + Math.sin(tt * 2.5) * 0.025;
  withPose(ctx, 120, 193, { sx: bScale, sy: bScale }, () => {
    glow(ctx, 120, 193, 32 + kB * 16, '#FF73B3', 0.42 + kB * 0.3);
    fillEll(ctx, 120, 193, 20, 20, radGrad(ctx, 120, 193, 3, 22, [[0, '#FFFBE0'], [0.45, '#FFD45C'], [0.85, '#E29A1F'], [1, '#A86A10']], 115, 188), 0, 'rgba(120,70,0,.65)', 2);
    fillEll(ctx, 120, 193, 13, 13, radGrad(ctx, 120, 193, 1, 15, [[0, '#FFFFFF'], [0.35, '#FFB5D3'], [0.75, '#F04E9D'], [1, '#A82270']], 116, 189), 0, 'rgba(110,20,70,.55)', 1.6);
    // sparkle in gem
    fillStar(ctx, 118, 190, 5.4, 2.2, 4, -Math.PI / 2 + Math.sin(tt * 1.5) * 0.2, hexA('#FFFFFF', 0.85));
    // prongs
    for (const [dx, dy] of [[-13, -6], [13, -6], [0, 14]]) fillEll(ctx, 120 + dx, 193 + dy, 2.2, 2.2, '#FFF8D8');
  });
  if (state.act === 'belly') {
    const p = partPhase(state, now, 'belly');
    if (p > 0) {
      burst(ctx, p, 120, 193, { count: 10, colors: ['#FF73B3', '#FFD45C', '#FFFFFF'], dist: 40, size: 3.2, shape: 'heart', seed: 195, gravity: -0.2 });
      burst(ctx, p, 120, 193, { count: 6, colors: ['#FFD45C', '#FFF8D8'], dist: 32, size: 2.8, shape: 'coin', seed: 197 });
    }
  }

  // --- Arms + hands (left arm before brooch, right grips scepter) ---
  // Left arm
  withPose(ctx, 94, 158, { rot: kHL * 0.95 + Math.sin(tt * 1.8 + 1) * 0.04 }, () => {
    fillEll(ctx, 86, 160, 13, 13, radGrad(ctx, 86, 160, 2, 15, [[0, '#FFE0EF'], [0.5, '#F46AB2'], [1, '#A8328F']], 82, 155), 0, 'rgba(96,24,80,.55)', 1.8);
    limb(ctx, 82, 170, 60, 203, 11, '#E053A0', '#FFC2DE', 'rgba(96,24,80,.55)');
    fillRound(ctx, 52, 199, 17, 7, 3.5, linGrad(ctx, 52, 199, 69, 206, [[0, '#FFF8D8'], [0.5, '#FFD45C'], [1, '#C98A14']]), 'rgba(120,70,0,.55)', 1.3);
    // porcelain glove hand
    fillEll(ctx, 58, 211, 11, 11, radGrad(ctx, 58, 211, 2, 13, [[0, '#FFFFFF'], [0.55, '#FFF0EC'], [1, '#EFB8C4']], 54, 207), 0, 'rgba(120,50,80,.5)', 1.8);
    fillEll(ctx, 54.6, 207.4, 3, 2.2, 'rgba(255,255,255,.85)');
    // pearl bracelet
    fillEll(ctx, 61, 201, 2.2, 2.2, '#FFFBE0', 0, 'rgba(140,90,0,.4)', 0.9);
    if (kHL > 0.05 && !state.reduce) {
      const p = partPhase(state, now, 'handL');
      burst(ctx, p, 54, 200, { count: 6, colors: ['#FFE36B', '#FFB5D3', '#FFFFFF'], dist: 26, size: 2.8, shape: 'star', seed: 199 });
    }
  });

  // --- Crown halo (acc2) ---------------------------
  withPose(ctx, 120, 38, {
    y: Math.sin(tt * 2.3) * 2.4 - kC * 8 - kA2 * 4,
    rot: Math.sin(tt * 1.5) * 0.05 + kA2 * 0.3 + kC * 0.1,
    sx: 1 + kA2 * 0.1 + kC * 0.06,
    sy: 1 + kA2 * 0.1 + kC * 0.06,
  }, () => {
    glow(ctx, 120, 36, 42 + kA2 * 22 + kC * 16, '#FFE36B', (0.42 + glint * 0.14) * sleepFade + kA2 * 0.2);
    // halo ring
    ctx.save();
    ctx.strokeStyle = hexA('#FFF3B0', 0.6);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(120, 40, 31, 9.5, 0, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = hexA('#FFD45C', 0.4);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(120, 40, 39, 12, 0, 0, TAU);
    ctx.stroke();
    ctx.restore();
    // crown body
    ctx.beginPath();
    ctx.moveTo(100, 47);
    ctx.lineTo(95, 24);
    ctx.lineTo(108, 34);
    ctx.lineTo(120, 14);
    ctx.lineTo(132, 34);
    ctx.lineTo(145, 24);
    ctx.lineTo(140, 47);
    ctx.closePath();
    ctx.fillStyle = linGrad(ctx, 100, 14, 140, 50, [[0, '#FFFBE0'], [0.35, '#FFE36B'], [0.7, '#FFC02E'], [1, '#D98A14']]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(130,80,0,.65)';
    ctx.lineWidth = 2;
    ctx.stroke();
    // crown base band
    fillRound(ctx, 98, 43, 44, 10, 4.5, linGrad(ctx, 98, 43, 142, 53, [[0, '#FFF8D8'], [0.45, '#FFD45C'], [1, '#D99A1F']]), 'rgba(130,80,0,.65)', 1.8);
    fillRound(ctx, 102, 45, 36, 2.6, 1.3, 'rgba(255,255,255,.6)');
    // jewels
    fillEll(ctx, 120, 48, 3.8, 3.8, radGrad(ctx, 120, 48, 0.5, 4.5, [[0, '#FFFFFF'], [0.45, '#8DF6FF'], [1, '#2B8CF0']]), 0, 'rgba(20,50,110,.6)', 1.2);
    fillEll(ctx, 108, 48, 2.8, 2.8, radGrad(ctx, 108, 48, 0.5, 3.4, [[0, '#FFFFFF'], [0.5, '#FF9CC8'], [1, '#E0267E']]), 0, 'rgba(110,20,70,.55)', 1);
    fillEll(ctx, 132, 48, 2.8, 2.8, radGrad(ctx, 132, 48, 0.5, 3.4, [[0, '#FFFFFF'], [0.5, '#FF9CC8'], [1, '#E0267E']]), 0, 'rgba(110,20,70,.55)', 1);
    // pearls on tips
    for (const [px, py] of [[95, 23], [120, 13], [145, 23]]) {
      fillEll(ctx, px, py, 3.4, 3.4, radGrad(ctx, px, py, 0.5, 4, [[0, '#FFFFFF'], [0.6, '#FFF3D6'], [1, '#D9B47A']], px - 1, py - 1), 0, 'rgba(130,90,20,.5)', 1);
    }
    // glint cross
    const gs = 4 + glint * 4 + kA2 * 6;
    ctx.save();
    ctx.globalAlpha = 0.75 + glint * 0.25;
    fillStar(ctx, 132, 24, gs, gs * 0.28, 4, 0, '#FFFFFF');
    ctx.restore();
  });
  if (state.act === 'acc2') {
    const p = partPhase(state, now, 'acc2');
    if (p > 0) {
      burst(ctx, p, 120, 34, { count: 10, colors: ['#FFE36B', '#FFF8D8', '#FF73B3', '#FFFFFF'], dist: 42, size: 3.4, shape: 'star', seed: 211 });
    }
  }

  // --- Scepter (acc) -------------------------------
  withPose(ctx, 198, 168, {
    rot: -(kC * 0.24 + kA * 0.42 + kHR * 0.12),
    y: -(kC * 6 + kA * 3),
  }, () => {
    glow(ctx, 198, 90, 26 + kA * 16 + kC * 14, '#FFE36B', 0.36 + glint * 0.14 + kA * 0.24);
    // shaft
    fillRound(ctx, 195, 100, 6, 124, 3, linGrad(ctx, 195, 100, 201, 100, [[0, '#FFF8D8'], [0.4, '#FFD45C'], [0.75, '#D99A1F'], [1, '#9A6608']]), 'rgba(110,70,0,.65)', 1.6);
    // spiral bands
    ctx.save();
    ctx.strokeStyle = 'rgba(130,80,0,.5)';
    ctx.lineWidth = 1.4;
    for (let y = 112; y < 218; y += 16) {
      ctx.beginPath();
      ctx.moveTo(195, y);
      ctx.lineTo(201, y + 5);
      ctx.stroke();
    }
    ctx.restore();
    // collar under topper
    fillRound(ctx, 191, 102, 14, 6, 3, linGrad(ctx, 191, 102, 205, 108, [[0, '#FFF8D8'], [0.5, '#FFD45C'], [1, '#C98A14']]), 'rgba(120,70,0,.55)', 1.2);
    // bottom finial
    ctx.beginPath();
    ctx.moveTo(198, 222);
    ctx.lineTo(204, 230);
    ctx.lineTo(198, 240);
    ctx.lineTo(192, 230);
    ctx.closePath();
    ctx.fillStyle = linGrad(ctx, 192, 222, 204, 240, [[0, '#FFF8D8'], [0.5, '#FFD45C'], [1, '#D99A1F']]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(110,70,0,.6)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    // star topper
    const starRot = -Math.PI / 2 + (state.reduce ? 0 : Math.sin(tt * 1.6) * 0.08) + kA * 1.2;
    twoPointStar(ctx, 198, 88, 18, linGrad(ctx, 180, 70, 216, 106, [[0, '#FFFBE0'], [0.4, '#FFE36B'], [0.78, '#FFB02E'], [1, '#D98A14']]), 'rgba(110,70,0,.7)', starRot);
    // inner star
    fillStar(ctx, 198, 88, 9, 3.8, 5, starRot + Math.PI / 5, linGrad(ctx, 190, 80, 206, 96, [[0, '#FFE7F2'], [0.5, '#FF8FC4'], [1, '#E0267E']]));
    // center jewel
    fillEll(ctx, 198, 88, 4.4, 4.4, radGrad(ctx, 198, 88, 0.5, 5, [[0, '#FFFFFF'], [0.45, '#8DF6FF'], [1, '#2B8CF0']]), 0, 'rgba(20,50,110,.55)', 1.2);
    // tiny pearls around topper
    for (const a of [-2.4, -0.7, 0.7, 2.4]) {
      fillEll(ctx, 198 + Math.cos(a) * 17, 88 + Math.sin(a) * 17, 2.6, 2.6, radGrad(ctx, 198, 88, 1, 20, [[0, '#FFFFFF'], [1, '#FFE9B0']]), 0, 'rgba(130,90,20,.45)', 0.9);
    }
  });
  if (state.act === 'acc') {
    const p = partPhase(state, now, 'acc');
    if (p > 0) {
      burst(ctx, p, 192, 78, { count: 10, colors: ['#FFE36B', '#FFF8D8', '#FF73B3', '#FFFFFF'], dist: 40, size: 3.4, shape: 'star', seed: 213 });
    }
  }

  // Right arm + hand (grip scepter, drawn over shaft)
  withPose(ctx, 148, 156, { rot: -(kHR * 0.18 + kC * 0.1) }, () => {
    fillEll(ctx, 154, 158, 13, 13, radGrad(ctx, 154, 158, 2, 15, [[0, '#FFE0EF'], [0.5, '#F46AB2'], [1, '#A8328F']], 158, 153), 0, 'rgba(96,24,80,.55)', 1.8);
    limb(ctx, 160, 164, 192, 167, 11, '#E053A0', '#FFC2DE', 'rgba(96,24,80,.55)');
    fillRound(ctx, 185, 163, 8, 16, 4, linGrad(ctx, 185, 163, 193, 179, [[0, '#FFF8D8'], [0.5, '#FFD45C'], [1, '#C98A14']]), 'rgba(120,70,0,.55)', 1.3);
    // porcelain glove gripping scepter
    fillEll(ctx, 198, 168, 11.5, 11, radGrad(ctx, 198, 168, 2, 13, [[0, '#FFFFFF'], [0.55, '#FFF0EC'], [1, '#EFB8C4']], 194, 164), 0, 'rgba(120,50,80,.5)', 1.8);
    fillEll(ctx, 194.6, 164.4, 3, 2.2, 'rgba(255,255,255,.85)');
    // finger lines
    ctx.save();
    ctx.strokeStyle = 'rgba(170,90,110,.5)';
    ctx.lineWidth = 1.3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(193 + i * 3.5, 170);
      ctx.lineTo(196 + i * 3.5, 175);
      ctx.stroke();
    }
    ctx.restore();
  });
  if (state.act === 'handR') {
    const p = partPhase(state, now, 'handR');
    if (p > 0) burst(ctx, p, 198, 158, { count: 6, colors: ['#FFE36B', '#FFB5D3', '#FFFFFF'], dist: 26, size: 2.8, shape: 'star', seed: 215 });
  }
  if (state.act === 'handL') {
    // handled in left arm block
  }

  // --- Star brooch (acc5) --------------------------
  withPose(ctx, 120, 152, {
    rot: (state.reduce ? 0 : Math.sin(tt * 1.3) * 0.12) + kA5 * TAU + kC * 0.4,
    sx: 1 + kA5 * 0.22 + kC * 0.1,
    sy: 1 + kA5 * 0.22 + kC * 0.1,
    y: -kA5 * 4,
  }, () => {
    glow(ctx, 120, 152, 24 + kA5 * 16 + kC * 10, '#FFE36B', 0.5);
    twoPointStar(ctx, 120, 152, 16, linGrad(ctx, 104, 136, 136, 168, [[0, '#FFFBE0'], [0.42, '#FFE36B'], [0.8, '#FFB02E'], [1, '#D98A14']]), 'rgba(120,70,0,.7)', -Math.PI / 2);
    fillStar(ctx, 120, 152, 9, 3.8, 5, -Math.PI / 2 + Math.PI / 5, linGrad(ctx, 112, 144, 128, 160, [[0, '#FFE7F2'], [0.5, '#FF8FC4'], [1, '#E0267E']]));
    fillEll(ctx, 120, 152, 3.8, 3.8, radGrad(ctx, 120, 152, 0.4, 4.4, [[0, '#FFFFFF'], [0.5, '#8DF6FF'], [1, '#2B8CF0']]), 0, 'rgba(20,50,110,.5)', 1);
  });
  if (state.act === 'acc5') {
    const p = partPhase(state, now, 'acc5');
    if (p > 0) {
      burst(ctx, p, 120, 150, { count: 9, colors: ['#FFE36B', '#FFB5D3', '#FFFFFF'], dist: 38, size: 3.2, shape: 'star', seed: 217 });
      burst(ctx, p, 120, 150, { count: 4, colors: ['#FF73B3', '#FFE7F2'], dist: 30, size: 2.6, shape: 'heart', seed: 219 });
    }
  }

  // --- Head ----------------------------------------
  withPose(ctx, 120, 140, { y: -kH * 5, rot: kH * 0.14 + Math.sin(tt * 1.8) * 0.015 }, () => {
    // back hair / elegant ringlets
    for (const side of [-1, 1]) {
      fillEll(ctx, 120 + side * 36, 106, 12, 20, linGrad(ctx, 120 + side * 36 - 12, 86, 120 + side * 36 + 12, 128, [[0, '#FFC2DE'], [0.45, '#E86BA8'], [1, '#A8328F']]), 0, 'rgba(96,24,80,.5)', 1.8);
      fillEll(ctx, 120 + side * 38, 124, 9.5, 11, linGrad(ctx, 120 + side * 38 - 9, 114, 120 + side * 38 + 9, 136, [[0, '#FFB0D2'], [0.5, '#E053A0'], [1, '#9A2A86']]), 0, 'rgba(96,24,80,.5)', 1.6);
      // pearl earring
      fillEll(ctx, 120 + side * 35, 132, 3.2, 3.2, radGrad(ctx, 120 + side * 35, 132, 0.5, 4, [[0, '#FFFFFF'], [0.6, '#FFF3D6'], [1, '#D9B47A']]), 0, 'rgba(130,90,20,.45)', 1);
    }
    // porcelain face
    const faceGrad = radGrad(ctx, 120, 104, 5, 56, [[0, '#FFFFFF'], [0.45, '#FFF8F4'], [0.82, '#FFE3E0'], [1, '#EFBCC2']], 108, 88);
    ellipsePath(ctx, 120, 104, 32, 35);
    ctx.fillStyle = faceGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(150,70,96,.45)';
    ctx.lineWidth = 1.9;
    ctx.stroke();
    // porcelain sheen
    ctx.fillStyle = 'rgba(255,255,255,.7)';
    ctx.beginPath();
    ctx.ellipse(103, 84, 8, 5, -0.6, 0, TAU);
    ctx.fill();
    // tiara band across forehead
    ctx.save();
    ctx.strokeStyle = linGrad(ctx, 94, 80, 146, 92, [[0, '#FFF8D8'], [0.5, '#FFD45C'], [1, '#D99A1F']]);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(95, 88);
    ctx.quadraticCurveTo(120, 70, 145, 88);
    ctx.stroke();
    ctx.restore();
    fillEll(ctx, 120, 78, 4.2, 4.2, radGrad(ctx, 120, 78, 0.5, 5, [[0, '#FFFFFF'], [0.5, '#FF8FC4'], [1, '#E0267E']]), 0, 'rgba(110,20,70,.55)', 1);

    drawFace(ctx, 120, 105, {
      mood, blink, gap: 16, rx: 7, ry: 10,
      color: '#3A1730', accent: '#FFB5D3', mouthColor: '#B83A5E',
      mouthY: 18, cheekColor: '#FF8FB5', cheekA: mood === 'sleep' ? 0.24 : 0.42, lineScale: 1.02,
    });
    // eyelashes
    ctx.save();
    ctx.strokeStyle = '#3A1730';
    ctx.lineWidth = 1.9;
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      const ex = 120 + side * 16;
      const dir = side;
      ctx.beginPath();
      ctx.moveTo(ex + dir * 4, 95);
      ctx.lineTo(ex + dir * 8.5, 90.5);
      ctx.moveTo(ex + dir * 1.5, 93.4);
      ctx.lineTo(ex + dir * 4, 88.4);
      ctx.stroke();
    }
    ctx.restore();
    // beauty mark
    fillEll(ctx, 128, 116, 1.2, 1.2, 'rgba(90,30,50,.55)');
  });

  // --- Combo confetti (stars + coins) --------------
  if (state.combo && pC > 0 && pC < 1) {
    burst(ctx, pC, 120, 100, { count: 18, colors: ['#FFE36B', '#FF73B3', '#FFFFFF', '#FFC74D', '#FFB5D3'], dist: 96, size: 4.4, shape: 'star', seed: 201 });
    burst(ctx, pC, 120, 168, { count: 12, colors: ['#FFE36B', '#FFF3BF'], dist: 82, size: 3.6, shape: 'coin', seed: 203, gravity: 0.4 });
    burst(ctx, pC, 198, 74, { count: 8, colors: ['#FFFFFF', '#FFE36B', '#FF73B3'], dist: 54, size: 3.4, shape: 'star', seed: 205 });
  }

  // --- FX ------------------------------------------
  ambientSparkles(ctx, tt, 29.9, { count: 6, cx: 120, cy: 132, rx: 88, ry: 96, color: '#FFD9EC', size: 2.2 * sleepFade });
  if (state.dizzy) orbitStars(ctx, now, 120, 56, 38, 11, ['#FFE36B', '#FFB5D3', '#FFFFFF'], 4, 3.4);
  if (state.sleep) drawZzz(ctx, tt, 0.85, '#C57A9A');

  ctx.restore();
}
