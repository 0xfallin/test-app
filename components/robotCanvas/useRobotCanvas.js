'use client';

import { useEffect, useRef, useState } from 'react';
import { drawRobot } from './render.js';
import { subscribe } from './ticker.js';
import { perfNow } from './core.js';

// Wires a <canvas> to the shared robot ticker: DPR-capped backing store,
// immediate first paint, off-screen pausing and reduced-motion static frames.
export default function useRobotCanvas(canvasRef, wrapRef, kind, size, state) {
  const stateRef = useRef(state);
  stateRef.current = state;
  const [visible, setVisible] = useState(true);
  const reduce = !!state.reduce;

  // Off-screen pause via shared IntersectionObserver per canvas.
  useEffect(() => {
    const el = wrapRef && wrapRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) setVisible(entry.isIntersecting);
    }, { rootMargin: '80px' });
    io.observe(el);
    return () => io.disconnect();
  }, [wrapRef]);

  const paint = () => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(2, Math.max(1, (typeof window !== 'undefined' && window.devicePixelRatio) || 1));
    const w = Math.max(1, Math.round(size * dpr));
    const h = Math.max(1, Math.round(size * (260 / 240) * dpr));
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
    }
    drawRobot(ctx, kind, { ...stateRef.current, now: perfNow() }, w, h);
  };

  // Sizing + first paint whenever the visual identity changes.
  useEffect(() => {
    paint();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, size]);

  // Continuous animation only while visible, allowed and tab is active.
  useEffect(() => {
    if (reduce || !visible) {
      paint();
      return undefined;
    }
    const unsub = subscribe(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      paint();
    });
    return unsub;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce, visible, kind, size]);

  // Redraw immediately for idle/sleep/mood/act/combo transitions even when static.
  useEffect(() => {
    paint();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.act, state.actAt, state.mood, state.dizzy, state.combo, state.comboAt, state.sleep, state.hover, reduce, kind, size]);
}
