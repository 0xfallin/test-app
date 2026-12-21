// One shared requestAnimationFrame loop for every visible Canvas robot.
const subs = new Set();
let raf = 0;
let last = 0;
let paused = false;

function frame(now) {
  raf = 0;
  last = now;
  if (paused) return;
  if (typeof document !== 'undefined' && document.hidden) {
    if (subs.size) raf = requestAnimationFrame(frame);
    return;
  }
  for (const fn of subs) {
    try { fn(now); } catch (e) { console.error(e); }
  }
  if (subs.size) raf = requestAnimationFrame(frame);
}

export function subscribe(fn) {
  subs.add(fn);
  if (!raf && typeof requestAnimationFrame !== 'undefined') raf = requestAnimationFrame(frame);
  return () => { subs.delete(fn); };
}

export function setRobotTickerPaused(value) {
  const next = !!value;
  if (paused === next) return;
  paused = next;
  if (!paused && subs.size && !raf && typeof requestAnimationFrame !== 'undefined') {
    raf = requestAnimationFrame(frame);
  }
}

export function activeTickerCount() {
  return subs.size;
}

if (typeof window !== 'undefined') {
  window.__rbTickerCount = activeTickerCount;
  window.__rbTickerLast = () => last;
}
