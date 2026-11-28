"use client";

import React, { useEffect, useLayoutEffect, useRef } from "react";
import { animate, useReducedMotion } from "motion/react";
import { EASE_OUT_EXPO } from "./MotionProvider";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

interface CountUpProps {
  /** The number to show. `null`/`undefined` shows the placeholder. */
  value: number | null | undefined;
  placeholder?: string;
  /** Seconds. */
  duration?: number;
  /** Seconds. */
  delay?: number;
  className?: string;
}

/**
 * A whole number that ticks to its new value instead of snapping, so a score
 * arriving (or changing between jobs) reads as the label being printed.
 * The rendered text is always the real value first, so nothing is hidden
 * if scripts fail; the tick runs only on the client, and not at all under
 * reduced motion.
 */
export function CountUp({ value, placeholder = "–", duration = 0.6, delay = 0, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const painted = useRef<number | null>(null); // the number on screen right now, mid-tick included
  const reduce = useReducedMotion();
  const target = typeof value === "number" && Number.isFinite(value) ? Math.round(value) : null;

  useIsoLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (target === null) {
      painted.current = null; // the next real value counts up from zero
      return;
    }
    const from = painted.current ?? 0;
    if (reduce || from === target) {
      node.textContent = String(target);
      painted.current = target;
      return;
    }
    node.textContent = String(from);
    const controls = animate(from, target, {
      duration,
      delay,
      ease: EASE_OUT_EXPO,
      onUpdate: (v) => {
        const n = Math.round(v);
        painted.current = n;
        node.textContent = String(n);
      },
      onComplete: () => {
        painted.current = target;
      },
    });
    return () => controls.stop();
  }, [target, reduce, duration, delay]);

  return (
    <span ref={ref} className={className}>
      {target ?? placeholder}
    </span>
  );
}
