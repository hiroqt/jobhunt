"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";

/**
 * "Sakto", the living-resume mascot.
 *
 * Two renderers behind one `state` contract:
 * - Rive (`/mascot/sakto.riv`, state machine "Mascot") when it loads and the
 *   visitor hasn't asked for reduced motion;
 * - the SVG below (animated with the `.mascot` CSS in globals.css) for the
 *   server render, while Rive loads, if it fails, and under reduced motion.
 * Callers never know which one they got.
 */
export type MascotState =
  | "idle"
  | "wave"
  | "reading"
  | "scanning"
  | "thinking"
  | "celebrating";

interface MascotProps {
  state?: MascotState;
  /** Rendered width in px; height follows the 210:224 artwork ratio. */
  size?: number;
  className?: string;
  /** Accessible description. Omit to mark the mascot as decorative. */
  label?: string;
}

const INK = "hsl(159 35% 10%)"; // face: always dark on the white sheet
const LINE = "hsl(var(--mascot-line))"; // outline + limbs: flips with the theme

const MascotSvg: React.FC<{ state: MascotState; size: number; className?: string }> = ({ state, size, className }) => {
  const armUp = state === "wave" || state === "celebrating";

  return (
    <svg
      viewBox="0 0 210 224"
      width={size}
      height={(size * 224) / 210}
      className={cn("mascot shrink-0 overflow-visible", className)}
      data-state={state}
      aria-hidden="true"
    >
      <ellipse cx="101" cy="214" rx="54" ry="7" fill={INK} opacity="0.12" />

      {state === "thinking" && (
        <g fill="hsl(var(--muted-foreground))">
          <circle data-part="dot" cx="168" cy="40" r="4.5" />
          <circle data-part="dot" cx="182" cy="26" r="5.5" />
          <circle data-part="dot" cx="197" cy="10" r="6.5" />
        </g>
      )}

      {state === "celebrating" && (
        <g data-part="confetti">
          <rect x="30" y="6" width="9" height="5" rx="2" fill="hsl(var(--mango))" />
          <circle cx="62" cy="2" r="4" fill="hsl(var(--melon))" />
          <rect x="150" y="2" width="9" height="5" rx="2" fill="hsl(var(--cala))" />
          <circle cx="180" cy="14" r="4" fill="hsl(var(--mango))" />
          <rect x="12" y="34" width="8" height="5" rx="2" fill="hsl(var(--cala))" />
          <circle cx="196" cy="48" r="3.5" fill="hsl(var(--melon))" />
        </g>
      )}

      <g data-part="body">
        {/* feet */}
        <ellipse cx="80" cy="204" rx="13" ry="6.5" fill={LINE} />
        <ellipse cx="122" cy="204" rx="13" ry="6.5" fill={LINE} />

        {/* left arm */}
        <path d="M46 122q-22 10-27 33" stroke={LINE} strokeWidth="7" fill="none" strokeLinecap="round" />

        {/* sheet */}
        <path
          d="M44 26a12 12 0 0 1 12-12h68l34 34v136a12 12 0 0 1-12 12H56a12 12 0 0 1-12-12z"
          fill="#fff"
          stroke={LINE}
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path
          d="M124 14v22a12 12 0 0 0 12 12h22"
          fill="hsl(129 18% 92%)"
          stroke={LINE}
          strokeWidth="5"
          strokeLinejoin="round"
        />

        {/* face */}
        <circle cx="70" cy="106" r="7" fill="hsl(var(--melon))" opacity="0.45" />
        <circle cx="134" cy="106" r="7" fill="hsl(var(--melon))" opacity="0.45" />
        <g data-part="eyes">
          <g data-part="pupils">
            <circle cx="84" cy="86" r="8.5" fill={INK} />
            <circle cx="120" cy="86" r="8.5" fill={INK} />
            <circle cx="87" cy="83" r="2.8" fill="#fff" />
            <circle cx="123" cy="83" r="2.8" fill="#fff" />
          </g>
        </g>
        {state === "celebrating" ? (
          <g>
            <path d="M88 104q14 24 28 0z" fill={INK} />
            <path d="M95 112q7 6 14 0" fill="hsl(var(--melon))" />
          </g>
        ) : state === "thinking" ? (
          <circle cx="108" cy="110" r="4.5" fill="none" stroke={INK} strokeWidth="4" />
        ) : state === "scanning" ? (
          <path d="M92 110h20" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        ) : (
          <path d="M90 106q12 13 24 0" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
        )}

        {/* resume lines */}
        <rect data-part="line" x="64" y="134" width="76" height="8" rx="4" fill="hsl(var(--cala))" />
        <rect data-part="line" x="64" y="150" width="56" height="8" rx="4" fill="hsl(129 11% 84%)" />
        <rect data-part="line" x="64" y="166" width="66" height="8" rx="4" fill="hsl(129 11% 84%)" />

        {/* right arm */}
        <g data-part="arm-r">
          {armUp ? (
            <path d="M156 114q24-14 22-42" stroke={LINE} strokeWidth="7" fill="none" strokeLinecap="round" />
          ) : (
            <path d="M156 122q22 10 27 33" stroke={LINE} strokeWidth="7" fill="none" strokeLinecap="round" />
          )}
        </g>

        {state === "scanning" && (
          <g data-part="lens">
            <circle cx="100" cy="150" r="21" fill="hsl(var(--mango) / 0.28)" stroke={INK} strokeWidth="6" />
            <path d="M115 165l17 17" stroke={INK} strokeWidth="9" strokeLinecap="round" />
          </g>
        )}
      </g>
    </svg>
  );
};

const RiveMascot = dynamic(() => import("@/components/brand/RiveMascot"), { ssr: false });

// Once Rive fails anywhere (old browser, blocked file), stop trying for this visit.
let riveUnavailable = false;

/** Read the outline colour the theme gives this spot; light outline = dark surroundings. */
function readDark(el: HTMLElement | null): boolean {
  if (!el) return false;
  const v = getComputedStyle(el).getPropertyValue("--mascot-line").trim(); // "H S% L%"
  const l = parseFloat(v.split(/\s+/)[2] ?? "");
  return Number.isFinite(l) && l > 50;
}

export const Mascot: React.FC<MascotProps> = ({ state = "idle", size = 160, className, label }) => {
  const wrap = useRef<HTMLSpanElement>(null);
  const [useRive, setUseRive] = useState(false);
  const [riveReady, setRiveReady] = useState(false);
  const [dark, setDark] = useState(false);
  // Start Rive only once this mascot is actually on screen (hidden copies never load it).
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const decide = () => setUseRive(!mq.matches && !riveUnavailable);
    decide();
    mq.addEventListener("change", decide);

    const sync = () => setDark(readDark(wrap.current));
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          sync();
          io.disconnect();
        }
      },
      { rootMargin: "200px" }
    );
    if (wrap.current) io.observe(wrap.current);
    return () => {
      mq.removeEventListener("change", decide);
      mo.disconnect();
      io.disconnect();
    };
  }, []);

  const height = (size * 224) / 210;
  const showRive = useRive && riveReady;

  return (
    <span
      ref={wrap}
      className={cn("relative inline-block shrink-0 align-middle", className)}
      style={{ width: size, height }}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <MascotSvg
        state={state}
        size={size}
        className={cn("absolute inset-0 transition-opacity duration-200", showRive && "opacity-0")}
      />
      {useRive && seen && (
        <RiveMascot
          state={state}
          dark={dark}
          onReady={() => setRiveReady(true)}
          onError={() => {
            riveUnavailable = true;
            setUseRive(false);
          }}
          className={cn(
            "absolute inset-0 overflow-visible transition-opacity duration-200",
            showRive ? "opacity-100" : "opacity-0"
          )}
        />
      )}
    </span>
  );
};
