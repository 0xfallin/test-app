'use client';

import { useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ROBOT_META } from '../lib/catalog.js';
import useRobotPoke from './useRobotPoke.js';
import useRobotCanvas from './robotCanvas/useRobotCanvas.js';

const PART_LABELS = {
  sprout: 'head, belly, hands, feet or antenna',
  radar: 'head, belly, hands, feet or ear dishes',
  zippy: 'head, belly, hands, wheel, scarf or fin',
  forge: 'head, belly, hands, feet, gear or chimney',
  volt: 'head, belly, hands, hover pods, bolt or orbit rings',
  nova: 'head, belly, hands, feet, cape, halo or star brooch',
  titan: 'head, belly, hands, feet, exhaust stacks or pauldrons',
  admiral: 'head, belly, hands, feet, crown, scepter, mantle or star brooch',
};

export default function Robot({
  kind = 'nova',
  size = 120,
  className = '',
  style = {},
  glow = null,
  sleep = false,
  talk = false,
  hover = false,
  mood = null,
  alt = null,
  onPointerDown: userPointerDown,
  onKeyDown: userKeyDown,
  onClick: userClick,
  ...rest
}) {
  const k = ROBOT_META[kind] ? kind : 'nova';
  const meta = ROBOT_META[k];
  const interactive = !!talk;
  const poke = useRobotPoke(k);
  const reduce = useReducedMotion();
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const height = Math.round(((size * 260) / 240) * 100) / 100;

  const drawState = {
    act: poke.act,
    actAt: poke.actAt,
    mood: poke.bubble?.mood || mood || null,
    dizzy: poke.dizzy,
    combo: poke.combo,
    comboAt: poke.comboAt,
    sleep,
    hover,
    reduce: !!reduce,
  };

  useRobotCanvas(canvasRef, wrapRef, k, size, drawState);

  const cls = [
    'rb-wrap',
    `rb-${k}`,
    `rb-tier-${meta.tier.toLowerCase()}`,
    hover ? 'rb-hover' : '',
    sleep ? 'rb-sleep' : '',
    interactive ? 'rb-talk' : '',
    poke.act ? `rb-act rb-act-${poke.act}` : '',
    poke.dizzy ? 'rb-dizzy' : '',
    poke.combo ? 'rb-combo' : '',
    className,
  ].filter(Boolean).join(' ');

  function handlePointerDown(e) {
    if (userPointerDown) userPointerDown(e);
    if (!interactive || e.button > 0) return;
    poke.onPointerDown(e);
  }

  function handleKeyDown(e) {
    if (userKeyDown) userKeyDown(e);
    if (interactive) poke.onKeyDown(e);
  }

  function handleClick(e) {
    if (interactive) e.stopPropagation();
    if (userClick) userClick(e);
  }

  return (
    <span
      ref={wrapRef}
      className={cls}
      style={{
        position: 'relative',
        display: 'inline-block',
        lineHeight: 0,
        verticalAlign: 'middle',
        touchAction: 'manipulation',
        WebkitTapHighlightColor: 'transparent',
        width: `${size}px`,
        height: `${height}px`,
        '--rb-size': `${size}px`,
        '--rb-glow': glow || meta.glow,
        ...style,
      }}
      role={interactive ? 'button' : 'img'}
      tabIndex={interactive ? 0 : undefined}
      aria-label={alt || (interactive
        ? `${meta.name} robot, tap its ${PART_LABELS[k] || PART_LABELS.nova}`
        : `${meta.name} robot`)}
      onPointerDown={handlePointerDown}
      onKeyDown={handleKeyDown}
      onClick={handleClick}
      onContextMenu={interactive ? (e) => e.preventDefault() : undefined}
      {...rest}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ display: 'block', width: '100%', height: '100%', pointerEvents: 'none' }}
      />
      <AnimatePresence>
        {poke.bubble ? (
          <motion.span
            key={poke.bubble.key}
            className="rb-bubble"
            role="status"
            style={{ pointerEvents: 'none' }}
            initial={reduce ? { opacity: 1, x: '-50%', y: '-78%' } : { opacity: 0, x: '-50%', y: '-66%', scale: 0.55 }}
            animate={{ opacity: 1, x: '-50%', y: '-78%', scale: 1 }}
            exit={{ opacity: 0, x: '-50%', y: '-72%', scale: 0.82 }}
            transition={{ type: 'spring', stiffness: 520, damping: 22, mass: 0.5 }}
          >
            {poke.bubble.text}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </span>
  );
}
