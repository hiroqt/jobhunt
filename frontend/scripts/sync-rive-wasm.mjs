// Copies the Rive engine (WebAssembly) that matches the installed player into
// public/rive/, so the app serves it itself instead of fetching it from a CDN.
// Runs on `npm install` (postinstall). Safe to run any time.
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "node_modules", "@rive-app", "canvas-lite", "rive.wasm");
const dest = join(root, "public", "rive", "rive.wasm");

if (!existsSync(src)) {
  console.warn("[sync-rive-wasm] @rive-app/canvas-lite not installed; skipping");
  process.exit(0);
}
mkdirSync(dirname(dest), { recursive: true });
copyFileSync(src, dest);
console.log("[sync-rive-wasm] copied rive.wasm to public/rive/");
