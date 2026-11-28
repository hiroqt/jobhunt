"use client";

import React from "react";
import { MotionConfig } from "motion/react";

/** ease-out-expo, the app's entrance and state-change curve (DESIGN.md › Motion). */
export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

/**
 * App-wide Motion defaults. `reducedMotion="user"` drops transform and layout
 * movement when the OS asks for reduced motion, while opacity and colour
 * changes still play, so state changes stay legible.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}>
      {children}
    </MotionConfig>
  );
}
