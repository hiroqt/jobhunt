import React from "react";

/**
 * The scissor-cut edge used by `.paper` / `.paper-slip` (globals.css).
 * Low-frequency noise nudges the sheet's edge by a pixel or two, so it reads as
 * cut by hand rather than drawn by a computer. Three seeds give three cuts.
 * Mounted once in the root layout.
 */
const CUTS = [
  { id: "paper-cut-a", seed: 3, freq: 0.022 },
  { id: "paper-cut-b", seed: 11, freq: 0.027 },
  { id: "paper-cut-c", seed: 23, freq: 0.019 },
];

export const PaperDefs: React.FC = () => (
  <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute", width: 0, height: 0 }}>
    <defs>
      {CUTS.map((c) => (
        <filter key={c.id} id={c.id} x="-3%" y="-3%" width="106%" height="106%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency={c.freq} numOctaves={2} seed={c.seed} result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale={4} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      ))}
    </defs>
  </svg>
);
