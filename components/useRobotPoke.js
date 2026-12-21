'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { perfNow } from './robotCanvas/core.js';
import { robotAnimPart, robotPartAt, robotReaction } from './robotParts.js';

const DIZZY_TAPS = 4;
const DIZZY_WINDOW = 1400;
const COMBO_WINDOW = 1800;

/**
 * Tap-a-robot interaction for the Canvas 2D characters: maps pointer
 * coordinates to a body part reaction, catches rapid pokes with a dizzy
 * reaction, and gives the L8 Admiral a scepter + crown "Royal decree!" combo.
 */
export default function useRobotPoke(kind) {
  const [act, setAct] = useState(null);
  const [actAt, setActAt] = useState(0);
  const [bubble, setBubble] = useState(null);
  const [dizzy, setDizzy] = useState(false);
  const [combo, setCombo] = useState(false);
  const [comboAt, setComboAt] = useState(0);
  const [stamp, setStamp] = useState(0);
  const taps = useRef([]);
  const lastRoyal = useRef(null);
  const actTimer = useRef(null);
  const bubbleTimer = useRef(null);
  const dizzyTimer = useRef(null);
  const comboTimer = useRef(null);
  const raf1 = useRef(0);
  const raf2 = useRef(0);

  const clearTimers = useCallback(() => {
    clearTimeout(actTimer.current);
    clearTimeout(bubbleTimer.current);
    clearTimeout(dizzyTimer.current);
    clearTimeout(comboTimer.current);
    cancelAnimationFrame(raf1.current);
    cancelAnimationFrame(raf2.current);
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const trigger = useCallback((rawPart) => {
    const part = robotAnimPart(kind, rawPart);
    const now = perfNow();
    const list = [...taps.current.filter((t) => now - t < DIZZY_WINDOW), now];
    const isDizzy = list.length >= DIZZY_TAPS;
    taps.current = isDizzy ? [] : list;
    setStamp(now);

    // Admiral combo: scepter (acc) + crown (acc2) in either order.
    let isCombo = false;
    if (kind === 'admiral' && !isDizzy && (part === 'acc' || part === 'acc2')) {
      const prev = lastRoyal.current;
      if (prev && prev.part !== part && now - prev.t <= COMBO_WINDOW) {
        isCombo = true;
        lastRoyal.current = null;
      } else {
        lastRoyal.current = { part, t: now };
      }
    }

    const reaction = isDizzy
      ? { mood: 'dizzy', text: "Eek, I'm dizzy!" }
      : isCombo
        ? { mood: 'star', text: 'Royal decree! All hail the Admiral!' }
        : (robotReaction(kind, rawPart) || robotReaction(kind, part) || { mood: 'happy', text: 'Hehe!' });

    const nextAct = isDizzy ? 'head' : part;
    cancelAnimationFrame(raf1.current);
    cancelAnimationFrame(raf2.current);
    setAct(null);
    raf1.current = requestAnimationFrame(() => {
      raf2.current = requestAnimationFrame(() => {
        setActAt(now);
        setAct(nextAct);
      });
    });
    clearTimeout(actTimer.current);
    actTimer.current = setTimeout(() => setAct(null), 1250);

    setBubble({ ...reaction, key: now, dizzy: isDizzy, combo: isCombo });
    clearTimeout(bubbleTimer.current);
    bubbleTimer.current = setTimeout(() => setBubble(null), isCombo ? 2600 : isDizzy ? 2400 : 1600);

    clearTimeout(dizzyTimer.current);
    if (isDizzy) {
      setDizzy(true);
      dizzyTimer.current = setTimeout(() => setDizzy(false), 1600);
    }

    clearTimeout(comboTimer.current);
    if (isCombo) {
      setCombo(true);
      setComboAt(now);
      comboTimer.current = setTimeout(() => setCombo(false), 2200);
    }
  }, [kind]);

  const onPointerDown = useCallback((e) => {
    if (e.button > 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = rect.width ? (e.clientX - rect.left) / rect.width : 0.5;
    const ny = rect.height ? (e.clientY - rect.top) / rect.height : 0.5;
    const hit = e.target && e.target.closest ? e.target.closest('[data-part]') : null;
    const part = (hit && hit.getAttribute('data-part')) || robotPartAt(kind, nx, ny);
    // Stop the tap from activating a surrounding card/link, but allow the poke.
    e.stopPropagation();
    trigger(part);
  }, [kind, trigger]);

  const onKeyDown = useCallback((e) => {
    if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
    e.preventDefault();
    e.stopPropagation();
    trigger('head');
  }, [trigger]);

  return { act, actAt, bubble, dizzy, combo, comboAt, stamp, trigger, onPointerDown, onKeyDown };
}
