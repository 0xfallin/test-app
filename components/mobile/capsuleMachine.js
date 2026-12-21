'use client';

import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';

const DOME = { x: 150, y: 154.6, r: 80.5 };
const FLOOR_Y = 190;
const CHUTE = { x: 150, y: 203 };
const CRANK = { x: 217.9, y: 295 };
const BULBS = [52.3, 76.7, 101.1, 125.6, 150, 174.4, 198.9, 223.3, 247.7];

const clamp = (n) => (n < 0 ? 0 : n > 1 ? 1 : n);
const easeOut = (n) => 1 - (1 - n) ** 3;
const gauss = (x, center, width) => Math.exp(-(((x - center) / width) ** 2));
const f1 = (n) => n.toFixed(1);
const f3 = (n) => n.toFixed(3);
const reduceMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export class CapsulePhysics {
  constructor(n) {
    this.agit = false;
    this.released = false;
    this.spinAge = 0;
    this.stopAge = 9;
    this.crank = 0;
    this.crank0 = 0;
    this.crankV = 0;
    this.calm = 0;
    this.t = 0;
    this.shake = 0;
    this.beat = 0;
    this.chase = 0;
    this.slow = 1;
    this.slowUntil = 0;
    this.mark = -1;
    this.markT = 0;
    this.kx = NaN;
    this.ky = NaN;
    this.glints = [];
    this.gi = 0;
    this.lastGlint = -9;
    this.drop = null;
    this.n = n;
    this.x = [];
    this.y = [];
    this.vx = [];
    this.vy = [];
    this.a = [];
    this.w = [];
    this.off = [];
    this.hitT = [];
    this.hitA = [];
    this.hitM = [];

    for (let i = 0; i < n; i++) {
      const col = i % 5;
      const row = Math.floor(i / 5);
      this.x.push(78 + 36 * col + (row % 2) * 14);
      this.y.push(76.6 + 34 * row);
      this.vx.push(0);
      this.vy.push(0);
      this.a.push(((67 * i) % 120) - 60);
      this.w.push(0);
      this.off.push(false);
      this.hitT.push(-9);
      this.hitA.push(0);
      this.hitM.push(0);
    }

    for (let i = 0; i < 5; i++) this.glints.push({ x: 0, y: 0, t: -9 });
    for (let i = 0; i < 700; i++) this.step(1 / 120);
  }

  glint(x, y) {
    if (this.t - this.lastGlint < 0.06) return;
    this.lastGlint = this.t;
    const g = this.glints[this.gi];
    this.gi = (this.gi + 1) % 5;
    g.x = x;
    g.y = y;
    g.t = this.t;
  }

  step(dt) {
    const { n, x, y, vx, vy, a, w, off } = this;
    this.t += dt;
    if (this.agit) this.spinAge += dt;
    else this.stopAge += dt;

    const released = this.agit && this.released;
    if (this.agit && !this.released && this.spinAge >= 0.24) {
      this.released = true;
      this.crankV = 1750;
      for (let i = 0; i < n; i++) {
        if (off[i]) continue;
        vy[i] -= 380 + 460 * Math.random();
        vx[i] += (Math.random() - 0.5) * 380;
        w[i] += (Math.random() - 0.5) * 1100;
      }
    }

    const h = released ? clamp((this.spinAge - 0.24) / 0.3) : 0;

    for (let i = 0; i < n; i++) {
      if (off[i]) continue;
      vy[i] += 980 * dt;
      if (this.agit && !this.released) vy[i] += 260 * dt;

      if (released) {
        const dx = x[i] - 150;
        const dy = y[i] - 154.6;
        const len = Math.hypot(dx, dy) || 1;
        vx[i] += ((-dy / len) * 2700 * h + (Math.random() - 0.5) * 1200) * dt;
        vy[i] += ((dx / len) * 2700 * h + (Math.random() - 0.5) * 1200) * dt;
        if (dy > 0) vy[i] -= 700 * h * (dy / 97.5) * dt;
        if (dy > 8 && Math.random() < 7 * dt) {
          vy[i] -= 380 + 440 * Math.random();
          vx[i] += (Math.random() - 0.5) * 320;
          w[i] += (Math.random() - 0.5) * 1400;
        }
      }

      vx[i] *= 0.997;
      vy[i] *= 0.997;
      w[i] *= 0.985;

      const speed = Math.hypot(vx[i], vy[i]);
      if (speed > 1000) {
        vx[i] *= 1000 / speed;
        vy[i] *= 1000 / speed;
      }

      x[i] += vx[i] * dt;
      y[i] += vy[i] * dt;
      a[i] += w[i] * dt;
    }

    const restitution = this.agit ? 0.6 : 0.32;
    const tangentRestitution = this.agit ? 0.62 : 0.42;

    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < n; i++) {
        if (off[i]) continue;

        for (let j = i + 1; j < n; j++) {
          if (off[j]) continue;
          const dx = x[i] - x[j];
          const dy = y[i] - y[j];
          const dist2 = dx * dx + dy * dy;
          if (dist2 >= 1156 || dist2 === 0) continue;
          const dist = Math.sqrt(dist2);
          const nx = dx / dist;
          const ny = dy / dist;
          const push = (34 - dist) / 2;
          x[i] += nx * push;
          y[i] += ny * push;
          x[j] -= nx * push;
          y[j] -= ny * push;
          const rel = (vx[i] - vx[j]) * nx + (vy[i] - vy[j]) * ny;
          if (rel < 0) {
            const impulse = (-(1 + restitution) * rel) / 2;
            vx[i] += impulse * nx;
            vy[i] += impulse * ny;
            vx[j] -= impulse * nx;
            vy[j] -= impulse * ny;
            const tangent = -((vx[i] - vx[j]) * ny) + (vy[i] - vy[j]) * nx;
            w[i] += 0.9 * tangent;
            w[j] += 0.9 * tangent;
          }
        }

        if (this.drop && this.kx === this.kx) {
          const dx = x[i] - this.kx;
          const dy = y[i] - this.ky;
          const dist = Math.hypot(dx, dy);
          if (dist < 34 && dist > 0) {
            const nx = dx / dist;
            const ny = dy / dist;
            x[i] += nx * (34 - dist);
            y[i] += ny * (34 - dist);
            vx[i] += 60 * nx;
            vy[i] += 60 * ny;
          }
        }

        const dx = x[i] - DOME.x;
        const dy = y[i] - DOME.y;
        const dist = Math.hypot(dx, dy);
        if (dist > DOME.r) {
          const nx = dx / dist;
          const ny = dy / dist;
          x[i] = DOME.x + DOME.r * nx;
          y[i] = DOME.y + DOME.r * ny;
          const radial = vx[i] * nx + vy[i] * ny;
          if (radial > 0) {
            vx[i] -= (1 + tangentRestitution) * radial * nx;
            vy[i] -= (1 + tangentRestitution) * radial * ny;
            if (radial > 230) {
              this.hitT[i] = this.t;
              this.hitA[i] = 57.3 * Math.atan2(ny, nx);
              this.hitM[i] = Math.min(1, radial / 720);
              if (radial > 420 && y[i] < 184) {
                this.glint(150 + 96.5 * nx, 154.6 + 96.5 * ny);
              }
            }
          }
          const tangent = -(vx[i] * ny) + vy[i] * nx;
          vx[i] -= -(0.012 * tangent * ny);
          vy[i] -= 0.012 * tangent * nx;
          w[i] += ((tangent / 17) * 57.3 - w[i]) * 0.25;
        }

        if (y[i] > FLOOR_Y) {
          y[i] = FLOOR_Y;
          if (vy[i] > 0) vy[i] *= -(this.agit ? 0.55 : 0.38);
          vx[i] *= 0.985;
          w[i] += ((vx[i] / 17) * 57.3 - w[i]) * 0.2;
        }
      }
    }

    if (this.agit && !this.released) {
      this.crank = this.crank0 - 40 * easeOut(clamp(this.spinAge / 0.24));
      this.crankV = 0;
    } else if (released) {
      this.crankV += (900 - this.crankV) * Math.min(1, 2.6 * dt);
    } else {
      const phase = (180 - (((this.crank % 180) + 180) % 180)) % 180;
      if (phase < 0.6 && this.crankV < 260) {
        this.crank = 180 * Math.round(this.crank / 180);
        this.crankV = 0;
      } else if (this.crankV > 0 || phase >= 0.6) {
        this.crankV = Math.max(60, Math.min(this.crankV * Math.exp(-(4 * dt)), 7 * phase + 40));
      }
    }
    this.crank += this.crankV * dt;

    const targetShake = released ? 1 : 0;
    this.shake += (targetShake - this.shake) * Math.min(1, dt * (targetShake > this.shake ? 14 : 4.5));
    if (this.shake < 0.002) this.shake = 0;

    if (this.agit) {
      const progress = clamp((this.spinAge - 0.24) / 1.7);
      this.beat += dt / (0.62 - 0.26 * progress);
      this.chase += dt * (this.released ? 7 + 17 * progress : 3);
    }
  }

  energy() {
    let max = 0;
    for (let i = 0; i < this.n; i++) {
      if (!this.off[i]) max = Math.max(max, Math.abs(this.vx[i]) + Math.abs(this.vy[i]));
    }
    return max;
  }
}

function dropPose(drop, t) {
  if (t < 0.26) {
    const p = t / 0.26;
    return {
      x: drop.fx,
      y: drop.fy - 14 * easeOut(p),
      a: drop.fa + 28 * Math.sin(p * Math.PI),
      sx: 1,
      sy: 1,
      sc: 1 + 0.22 * (1 + 3.2 * (p - 1) ** 3 + 2.2 * (p - 1) ** 2),
      op: 1,
      g: 1,
    };
  }
  if (t < 0.72) {
    const p = (t - 0.26) / 0.46;
    const startY = Math.min(drop.fy - 14, FLOOR_Y);
    const x = drop.fx + (CHUTE.x - drop.fx) * (0.5 - Math.cos(Math.PI * p) / 2);
    let y = startY + (FLOOR_Y - startY) * Math.min(1, (p / 0.62) ** 2);
    if (p > 0.62) y -= 9 * Math.sin((Math.PI * (p - 0.62)) / 0.38);
    const squash = 0.2 * gauss(p, 0.62, 0.06) + 0.1 * gauss(p, 0.94, 0.04);
    return {
      x,
      y,
      a: drop.fa + ((x - drop.fx) / 17) * 57.3 + 60 * p,
      sx: 1 + squash,
      sy: 1 - squash,
      sc: 1.22 - 0.22 * p,
      op: 1,
      g: 1,
    };
  }
  const p = clamp((t - 0.26 - 0.46) / 0.18);
  return {
    x: CHUTE.x,
    y: FLOOR_Y + (CHUTE.y + 16 - FLOOR_Y) * p * p,
    a: drop.fa + ((CHUTE.x - drop.fx) / 17) * 57.3 + 60,
    sx: 1 - 0.28 * p,
    sy: 1 + 0.22 * p,
    sc: 1 - 0.5 * p,
    op: 1 - clamp((p - 0.55) / 0.45),
    g: 1 - p,
  };
}

function draw(nodes, m) {
  if (!nodes || !m) return;
  const now = performance.now();
  const drop = m.drop;
  m.kx = NaN;

  for (let i = 0; i < m.n; i++) {
    const node = nodes.caps[i];
    if (!node) continue;
    let x = m.x[i];
    let y = m.y[i];
    let a = m.a[i];
    let scale = 1;
    let opacity = m.off[i] ? 0 : 1;
    let glow = m.mark === i ? clamp((now - m.markT) / 260) : 0;
    let transform;

    if (drop && drop.i === i) {
      const pose = dropPose(drop, (now - drop.t0) / 1000);
      x = pose.x;
      y = pose.y;
      a = pose.a;
      scale = pose.sc;
      opacity = pose.op;
      glow = pose.g;
      m.kx = x;
      m.ky = y;
      transform = `translate(${f1(x)} ${f1(y)}) scale(${f3(pose.sx * scale)} ${f3(pose.sy * scale)})`;
    } else {
      const sinceHit = m.t - m.hitT[i];
      const squash = sinceHit < 0.14 ? 0.26 * m.hitM[i] * Math.cos(((sinceHit / 0.14) * Math.PI) / 2) : 0;
      transform = squash > 0.004
        ? `translate(${f1(x)} ${f1(y)}) rotate(${f1(m.hitA[i])}) scale(${f3(1 - squash)} ${f3(1 + 0.55 * squash)}) rotate(${f1(-m.hitA[i])})`
        : `translate(${f1(x)} ${f1(y)})`;
    }

    node.setAttribute('transform', transform);
    const spinGroup = node.children[1];
    if (spinGroup) spinGroup.setAttribute('transform', `rotate(${f1(a)})`);
    node.style.opacity = opacity === 1 ? '1' : f3(opacity);
    if (glow > 0 || m.mark === i) {
      const halo = node.firstElementChild;
      if (halo) halo.setAttribute('opacity', f3(glow));
    }
  }

  if (nodes.prevMark !== m.mark) {
    if (nodes.prevMark >= 0 && !(drop && drop.i === nodes.prevMark)) {
      const prev = nodes.caps[nodes.prevMark];
      const halo = prev && prev.firstElementChild;
      if (halo) halo.setAttribute('opacity', '0');
    }
    nodes.prevMark = m.mark;
  }

  if (nodes.crank) {
    nodes.crank.setAttribute('transform', `rotate(${f1(m.crank % 360)} ${CRANK.x} ${CRANK.y})`);
  }

  if (nodes.blur) {
    const strength = clamp((m.crankV - 300) / 520);
    nodes.blur.setAttribute('opacity', f3(strength));
    if (strength > 0) nodes.blur.setAttribute('transform', `rotate(${f1(m.crank % 360)} ${CRANK.x} ${CRANK.y})`);
  }

  const shake = m.shake;
  const beat = m.beat % 1;
  const pulse = m.agit ? gauss(beat, 0.07, 0.05) + 0.65 * gauss(beat, 0.26, 0.05) : 0;

  if (nodes.body) {
    let tx = 0;
    let ty = 0;
    let rot = 0;
    let sx = 1;
    let sy = 1;
    if (m.agit && !m.released) {
      const p = Math.sin((clamp(m.spinAge / 0.24) * Math.PI) / 2);
      sy = 1 - 0.032 * p;
      sx = 1 + 0.014 * p;
      rot = -1.4 * p;
    }
    if (m.agit && m.released) {
      const p = m.spinAge - 0.24;
      if (p < 0.3) {
        ty -= 11 * Math.sin((Math.PI * p) / 0.3);
        sy += 0.025 * Math.sin((Math.PI * p) / 0.3);
        sx -= 0.012 * Math.sin((Math.PI * p) / 0.3);
      } else if (p < 0.46) {
        const q = 0.04 * Math.sin((Math.PI * (p - 0.3)) / 0.16);
        sy -= q;
        sx += 0.6 * q;
      }
    }
    if (shake > 0) {
      tx += shake * (2.1 * Math.sin(71 * m.t) + 0.9 * Math.sin(29 * m.t));
      ty += shake * Math.cos(57 * m.t) * 1.3;
      rot += shake * Math.sin(43 * m.t);
      const s = 1 + 0.024 * pulse * shake;
      sx *= s;
      sy *= s;
    }
    if (!m.agit && m.stopAge < 0.7) {
      const p = m.stopAge;
      ty += 3.2 * Math.sin(24 * p) * Math.exp(-(6.5 * p));
      sy -= 0.02 * Math.sin(24 * p) * Math.exp(-(6.5 * p));
    }
    const rest = Math.abs(tx) + Math.abs(ty) + Math.abs(rot) + Math.abs(sx - 1) + Math.abs(sy - 1) < 0.002;
    nodes.body.setAttribute(
      'transform',
      rest ? '' : `translate(${f3(tx)} ${f3(ty)}) translate(150 334) rotate(${f3(rot)}) scale(${f3(sx)} ${f3(sy)}) translate(-150 -334)`
    );
  }

  if (nodes.halo) nodes.halo.setAttribute('opacity', f3(shake * (0.35 + 0.65 * pulse)));

  if (nodes.bulbs) {
    if (m.agit) {
      if (!nodes.bulbsActive) nodes.bulbsActive = true;
      const total = BULBS.length;
      for (let i = 0; i < total; i++) {
        const nearest = Math.max(
          Math.exp(-(1.2 * ((((m.chase - i) % total) + total) % total))),
          Math.exp(-(1.2 * ((((m.chase + total / 2 - i) % total) + total) % total)))
        );
        const bulb = nodes.bulbs.children[i];
        if (!bulb) continue;
        bulb.setAttribute('opacity', f3(0.22 + 0.78 * nearest));
        bulb.setAttribute('transform', `translate(${BULBS[i]} 254.7) scale(${f3(0.7 + 0.6 * nearest)}) translate(${-BULBS[i]} -254.7)`);
      }
    } else if (nodes.bulbsActive) {
      nodes.bulbsActive = false;
      for (const bulb of Array.from(nodes.bulbs.children)) {
        bulb.removeAttribute('opacity');
        bulb.removeAttribute('transform');
      }
    }
  }

  for (let i = 0; i < 5; i++) {
    const glint = nodes.glints[i];
    const g = m.glints[i];
    if (!glint) continue;
    const age = m.t - g.t;
    if (age < 0 || age > 0.3) {
      if (glint.getAttribute('opacity') !== '0') glint.setAttribute('opacity', '0');
      continue;
    }
    const p = age / 0.3;
    glint.setAttribute('opacity', f3(1 - p * p));
    glint.setAttribute('transform', `translate(${f1(g.x)} ${f1(g.y)}) scale(${f3(0.5 + 0.9 * easeOut(p))}) rotate(${f1(60 * p)})`);
  }
}

export function useCapsuleMachine(trigger) {
  const hostRef = useRef(null);
  const nodesRef = useRef(null);
  const physicsRef = useRef(null);
  const rafRef = useRef(0);
  const lastRef = useRef(0);
  const mountedRef = useRef(false);
  const dropTimerRef = useRef(null);
  const dropResolveRef = useRef(null);

  const cancel = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    lastRef.current = 0;
  }, []);

  const clearDropTimer = useCallback(() => {
    if (dropTimerRef.current != null) {
      clearTimeout(dropTimerRef.current);
      dropTimerRef.current = null;
    }
  }, []);

  const startLoop = useCallback(() => {
    if (!mountedRef.current) return;
    const cur = physicsRef.current;
    if (cur) cur.calm = 0;
    if (rafRef.current || reduceMotion()) return;
    lastRef.current = 0;

    const frame = (now) => {
      if (!mountedRef.current) {
        rafRef.current = 0;
        return;
      }
      const m = physicsRef.current;
      const nodes = nodesRef.current;
      if (!m || !nodes) {
        rafRef.current = 0;
        return;
      }
      if (now > m.slowUntil) m.slow += (1 - m.slow) * 0.07;
      const delta = Math.min(1 / 30, (now - (lastRef.current || now)) / 1000 || 1 / 60) * m.slow;
      lastRef.current = now;
      for (let i = 0; i < 4; i++) m.step(delta / 4);

      if (m.drop) {
        const elapsed = (performance.now() - m.drop.t0) / 1000;
        if (!m.drop.clink && elapsed >= 0.72) {
          m.drop.clink = true;
          m.lastGlint = -9;
          m.glint(CHUTE.x, CHUTE.y - 4);
        }
        if (elapsed >= 0.9) {
          const done = m.drop.done;
          m.drop = null;
          m.mark = -1;
          done();
        }
      }

      draw(nodes, m);

      const calm =
        !m.agit &&
        !m.drop &&
        m.crankV === 0 &&
        m.shake === 0 &&
        m.stopAge > 0.7 &&
        m.energy() < 8;
      m.calm = calm ? m.calm + 1 : 0;
      if (m.calm > 45) {
        rafRef.current = 0;
        lastRef.current = 0;
        return;
      }
      rafRef.current = requestAnimationFrame(frame);
    };

    rafRef.current = requestAnimationFrame(frame);
  }, []);

  useLayoutEffect(() => {
    mountedRef.current = true;
    cancel();
    clearDropTimer();
    const host = hostRef.current;
    const svg = host?.querySelector('.cc-svg');
    const caps = svg ? Array.from(svg.querySelectorAll('.cc-cap')) : [];
    if (!svg || !caps.length) {
      nodesRef.current = null;
      physicsRef.current = null;
    } else {
      nodesRef.current = {
        svg,
        caps,
        crank: svg.querySelector('.cc-crank'),
        blur: svg.querySelector('.cc-blur'),
        body: svg.querySelector('.cc-body'),
        halo: svg.querySelector('.cc-halo'),
        bulbs: svg.querySelector('.cc-bulbs'),
        glints: Array.from(svg.querySelectorAll('.cc-glints > g')),
        prevMark: -1,
        bulbsActive: false,
      };
      physicsRef.current = new CapsulePhysics(caps.length);
      draw(nodesRef.current, physicsRef.current);
    }
    return () => {
      mountedRef.current = false;
      cancel();
      clearDropTimer();
      const pendingDrop = dropResolveRef.current;
      dropResolveRef.current = null;
      if (pendingDrop) pendingDrop();
      nodesRef.current = null;
      physicsRef.current = null;
    };
  }, [trigger, cancel, clearDropTimer]);

  useEffect(() => {
    if (reduceMotion() || !mountedRef.current) return undefined;
    const m = physicsRef.current;
    if (m) {
      for (let i = 0; i < m.n; i++) {
        m.vy[i] -= 120 + 240 * Math.random();
        m.vx[i] += (Math.random() - 0.5) * 160;
      }
      startLoop();
    }
    return cancel;
  }, [trigger, startLoop, cancel]);

  const start = useCallback(() => {
    const m = physicsRef.current;
    if (!m) return;
    m.agit = true;
    m.released = false;
    m.spinAge = 0;
    m.crank0 = m.crank;
    m.beat = 0;
    m.chase = 0;
    m.mark = -1;
    m.slow = 1;
    m.slowUntil = 0;
    startLoop();
  }, [startLoop]);

  const stop = useCallback(() => {
    const m = physicsRef.current;
    if (!m) return;
    m.agit = false;
    m.released = false;
    m.stopAge = 0;
    startLoop();
  }, [startLoop]);

  const slowmo = useCallback(
    (ms) => {
      const m = physicsRef.current;
      if (!m || reduceMotion()) return;
      m.slow = 0.2;
      m.slowUntil = performance.now() + ms;
      startLoop();
    },
    [startLoop]
  );

  const mark = useCallback(
    (index) => {
      const m = physicsRef.current;
      if (!m) return;
      m.mark = index;
      m.markT = performance.now();
      startLoop();
    },
    [startLoop]
  );

  const pick = useCallback((labels, amount) => {
    const m = physicsRef.current;
    if (!m) return { i: -1, exact: false };
    let exact = -1;
    let exactY = -Infinity;
    let fallback = -1;
    let fallbackY = -Infinity;
    for (let i = 0; i < m.n; i++) {
      if (m.off[i]) continue;
      if (m.y[i] > fallbackY) {
        fallbackY = m.y[i];
        fallback = i;
      }
      if (labels[i] === amount && m.y[i] > exactY) {
        exactY = m.y[i];
        exact = i;
      }
    }
    return { i: exact >= 0 ? exact : fallback, exact: exact >= 0 };
  }, []);

  const dropOut = useCallback(
    (index) =>
      new Promise((resolve) => {
        const m = physicsRef.current;
        if (!mountedRef.current || !m || index < 0 || reduceMotion()) {
          if (m) m.mark = -1;
          if (m && nodesRef.current) draw(nodesRef.current, m);
          resolve();
          return;
        }
        clearDropTimer();
        dropResolveRef.current = resolve;
        m.off[index] = true;
        let finished = false;
        m.drop = {
          i: index,
          t0: performance.now(),
          fx: m.x[index],
          fy: m.y[index],
          fa: m.a[index],
          clink: false,
          done: () => {
            if (finished) return;
            finished = true;
            if (dropResolveRef.current === resolve) dropResolveRef.current = null;
            if (nodesRef.current) draw(nodesRef.current, m);
            resolve();
            clearDropTimer();
            if (!mountedRef.current) return;
            dropTimerRef.current = setTimeout(() => {
              dropTimerRef.current = null;
              if (!mountedRef.current) return;
              m.off[index] = false;
              m.x[index] = 150 + (Math.random() - 0.5) * 30;
              m.y[index] = 154.6 - 97.5 + 17 + 2;
              m.vx[index] = (Math.random() - 0.5) * 60;
              m.vy[index] = 40;
              startLoop();
            }, 1100);
          },
        };
        startLoop();
      }),
    [startLoop, clearDropTimer]
  );

  return { hostRef, start, stop, slowmo, mark, pick, dropOut };
}
