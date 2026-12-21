'use client';

import { drawSprout, drawRadar, drawZippy, drawForge } from './botsLow.js';
import { drawVolt, drawNova, drawTitan, drawAdmiral } from './botsHigh.js';

const DRAW = {
  sprout: drawSprout,
  radar: drawRadar,
  zippy: drawZippy,
  forge: drawForge,
  volt: drawVolt,
  nova: drawNova,
  titan: drawTitan,
  admiral: drawAdmiral,
};

export const ROBOT_ART_KINDS = Object.keys(DRAW);

// Renders one frame into a canvas backing store of `width` x `height` pixels,
// using a 240 x 260 logical coordinate space shared by all characters.
export function drawRobot(ctx, kind, state, width, height) {
  if (!ctx) return;
  const k = DRAW[kind] ? kind : 'nova';
  const now = state && state.now != null ? state.now : (typeof performance !== 'undefined' ? performance.now() : Date.now());
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, width, height);
  ctx.setTransform(width / 240, 0, 0, height / 260, 0, 0);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  try {
    DRAW[k](ctx, state || {}, now);
  } catch (e) {
    // A single bad frame must never kill the shared ticker.
    console.error('robot draw error', k, e);
  }
  ctx.restore();
}
