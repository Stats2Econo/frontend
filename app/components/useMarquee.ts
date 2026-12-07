"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent, type FocusEvent } from "react";

/**
 * Builds a slider track: the items repeated until one "lap" has at least `minPerLap`
 * cards (so the row is always wider than the screen), then that lap twice.
 */
export function marqueeTrack<T>(items: T[], minPerLap: number) {
  const lap: T[] = [];
  while (items.length > 0 && lap.length < minPerLap) lap.push(...items);
  return { track: [...lap, ...lap], lapLength: lap.length };
}

/**
 * Endless horizontal slider. A single position (in px) drives the track, wrapped
 * around one lap, so auto-scroll, the arrow buttons and dragging/swiping can never
 * run past the end of the cards.
 *
 * Auto-scroll pauses on mouse hover, keyboard focus, the pause button, while dragging,
 * and entirely for people who prefer reduced motion.
 */
export function useMarquee<T extends HTMLElement>(lapLength: number, speed = 40) {
  const trackRef = useRef<T>(null);
  const [paused, setPaused] = useState(false);
  const state = useRef({
    offset: 0,
    paused: false,
    hover: false,
    focus: false,
    drag: null as null | { id: number; startX: number; startOffset: number; moved: boolean },
    tween: null as null | { from: number; to: number; start: number },
    suppressClickUntil: 0,
  });

  useEffect(() => {
    state.current.paused = paused;
  }, [paused]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || lapLength === 0) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let last = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const s = state.current;
      const dt = Math.min(now - last, 100) / 1000;
      last = now;

      // Width of one lap = distance from the first card to the first card of the copy.
      const first = track.children[0] as HTMLElement | undefined;
      const copy = track.children[lapLength] as HTMLElement | undefined;
      const lap = first && copy ? copy.offsetLeft - first.offsetLeft : 0;

      if (lap > 0) {
        if (s.tween) {
          const t = Math.min((now - s.tween.start) / 450, 1);
          s.offset = s.tween.from + (s.tween.to - s.tween.from) * (1 - (1 - t) ** 3);
          if (t === 1) s.tween = null;
        } else if (!s.drag && !s.paused && !s.hover && !s.focus && !reduceMotion.matches) {
          s.offset += speed * dt;
        }
        if (!s.tween && !s.drag) s.offset = ((s.offset % lap) + lap) % lap;
        const shown = ((s.offset % lap) + lap) % lap;
        track.style.transform = `translate3d(${-shown}px, 0, 0)`;
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [lapLength, speed]);

  /** Moves the slider by one card. */
  const nudge = useCallback((dir: -1 | 1) => {
    const track = trackRef.current;
    const a = track?.children[0] as HTMLElement | undefined;
    const b = track?.children[1] as HTMLElement | undefined;
    if (!a || !b) return;
    const s = state.current;
    const base = s.tween ? s.tween.to : s.offset;
    s.tween = { from: s.offset, to: base + dir * (b.offsetLeft - a.offsetLeft), start: performance.now() };
  }, []);

  const togglePause = useCallback(() => setPaused((p) => !p), []);

  /** Props for the element around the track (it should clip with overflow-hidden). */
  const viewportProps = {
    onPointerEnter: (e: PointerEvent) => {
      if (e.pointerType === "mouse") state.current.hover = true;
    },
    onPointerLeave: (e: PointerEvent) => {
      if (e.pointerType === "mouse") state.current.hover = false;
    },
    onPointerDown: (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const s = state.current;
      s.tween = null;
      s.drag = { id: e.pointerId, startX: e.clientX, startOffset: s.offset, moved: false };
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const d = state.current.drag;
      if (!d || d.id !== e.pointerId) return;
      const dx = e.clientX - d.startX;
      if (!d.moved && Math.abs(dx) > 6) {
        d.moved = true;
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      if (d.moved) state.current.offset = d.startOffset - dx;
    },
    onPointerUp: () => {
      const s = state.current;
      // A drag that ends on a card link should not open it.
      if (s.drag?.moved) s.suppressClickUntil = performance.now() + 300;
      s.drag = null;
    },
    onPointerCancel: () => {
      state.current.drag = null;
    },
    onClickCapture: (e: { preventDefault(): void; stopPropagation(): void }) => {
      if (performance.now() < state.current.suppressClickUntil) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    onDragStart: (e: { preventDefault(): void }) => e.preventDefault(),
    onFocus: () => {
      state.current.focus = true;
    },
    onBlur: (e: FocusEvent<HTMLElement>) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) state.current.focus = false;
    },
  };

  return { trackRef, paused, togglePause, nudge, viewportProps };
}
