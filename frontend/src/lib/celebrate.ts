/**
 * Paper confetti for real milestones (PRODUCT.md: celebrations at real
 * milestones, never streaks or points). Snips of mango, calamansi and
 * watermelon paper burst from an element and flutter down.
 *
 * Proton (drawcall/Proton) runs the physics; we draw the snips ourselves so
 * they look cut from the same paper as the cards. The engine is loaded on the
 * first celebration only, so it costs nothing on page load. Skipped entirely
 * under reduced motion or when the tab is hidden: the on-screen message and
 * the mascot's pose carry the moment on their own.
 */

type Snip = { color: string; w: number; h: number; corners: number[]; flip: number; flipSpeed: number };

const COLOR_VARS = ["--mango", "--cala", "--melon", "--mango", "--cala"];

function paperColors(): string[] {
  const css = getComputedStyle(document.documentElement);
  const dark = document.documentElement.classList.contains("dark");
  const colors = COLOR_VARS.map((v) => `hsl(${css.getPropertyValue(v).trim()})`);
  // A plain sheet among the flavours: white paper on the dark ground, ink on the light one.
  colors.push(dark ? "hsl(0 0% 100%)" : `hsl(${css.getPropertyValue("--rail").trim() || "200 10% 9%"})`);
  return colors;
}

function makeSnip(colors: string[]): Snip {
  const w = 6 + Math.random() * 5;
  const h = 9 + Math.random() * 7;
  // Each corner nudged a little, so no two snips are the same scissor cut.
  const corners = Array.from({ length: 8 }, () => (Math.random() - 0.5) * 1.6);
  return {
    color: colors[(Math.random() * colors.length) | 0],
    w,
    h,
    corners,
    flip: Math.random() * Math.PI * 2,
    flipSpeed: 0.12 + Math.random() * 0.18,
  };
}

let running = 0;

export async function celebrate(origin: Element | null, opts: { count?: number } = {}) {
  if (typeof window === "undefined" || !origin) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.hidden) return;
  if (running >= 2) return; // a third burst on top adds noise, not joy

  const rect = origin.getBoundingClientRect();
  if (!rect.width && !rect.height) return;

  const P = await import("proton-engine");
  const Proton = P.default as unknown as {
    new (): {
      addEmitter(e: unknown): void;
      addRenderer(r: unknown): void;
      update(): void;
      destroy(): void;
    };
    USE_CLOCK: boolean;
  };
  Proton.USE_CLOCK = true; // real time, so 120Hz screens don't fall twice as fast

  running++;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100vw",
    height: "100vh",
    pointerEvents: "none",
    zIndex: "100",
  });
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.remove();
    running--;
    return;
  }

  const colors = paperColors();
  const proton = new Proton();
  const emitter = new P.Emitter() as unknown as {
    rate: unknown;
    damping: number;
    p: { x: number; y: number };
    particles: unknown[];
    addInitialize(i: unknown): void;
    addBehaviour(b: unknown): void;
    emit(t: string): void;
  };
  emitter.rate = new P.Rate(new P.Span(opts.count ?? 54, (opts.count ?? 54) + 8), 0.01);
  emitter.damping = 0.028; // air drag: paper slows fast, then drifts
  emitter.addInitialize(new P.Life(1.5, 2.3));
  emitter.addInitialize(new P.Position(new P.CircleZone(0, 0, Math.min(rect.width, rect.height) / 4)));
  // A fan of ±55° around straight up.
  emitter.addInitialize(new P.Velocity(new P.Span(4.5, 9), new P.Span(0, 55, true), "polar"));
  emitter.addBehaviour(new P.Gravity(4.2));
  emitter.addBehaviour(new P.RandomDrift(14, 0, 0.06));
  emitter.addBehaviour(new P.Rotate(new P.Span(0, 360), new P.Span(-9, 9), "add"));
  emitter.addBehaviour(new P.Alpha(1, 0, Infinity, "easeInQuart"));
  emitter.p.x = rect.left + rect.width / 2;
  emitter.p.y = rect.top + rect.height / 2;
  proton.addEmitter(emitter);

  type Particle = { p: { x: number; y: number }; rotation: number; alpha: number; data: { snip?: Snip } };
  const renderer = new P.CustomRenderer(canvas) as unknown as {
    onProtonUpdate: () => void;
    onParticleCreated: (p: Particle) => void;
    onParticleUpdate: (p: Particle) => void;
  };
  renderer.onProtonUpdate = () => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  renderer.onParticleCreated = (p) => {
    p.data.snip = makeSnip(colors);
  };
  renderer.onParticleUpdate = (p) => {
    const s = p.data.snip;
    if (!s) return;
    s.flip += s.flipSpeed;
    const c = s.corners;
    const hw = s.w / 2;
    const hh = s.h / 2;
    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.translate(p.p.x, p.p.y);
    ctx.rotate((p.rotation * Math.PI) / 180);
    ctx.scale(1, Math.cos(s.flip)); // tumbling: the snip turns edge-on and back
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.moveTo(-hw + c[0], -hh + c[1]);
    ctx.lineTo(hw + c[2], -hh + c[3]);
    ctx.lineTo(hw + c[4], hh + c[5]);
    ctx.lineTo(-hw + c[6], hh + c[7]);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };
  proton.addRenderer(renderer);
  emitter.emit("once");

  const started = performance.now();
  await new Promise<void>((resolve) => {
    const tick = () => {
      proton.update();
      const done = performance.now() - started > 300 && emitter.particles.length === 0;
      if (done || performance.now() - started > 4000) return resolve();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  proton.destroy();
  canvas.remove();
  running--;
}
