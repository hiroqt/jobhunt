# Sakto: Rive mascot spec

Sakto is the living-resume mascot in sakto ka. The app plays it as a Rive animation, with an SVG fallback. This kit lets a designer build a richer version in the Rive editor that **drops in with no code changes**.

## What ships today

| File | What it is |
| --- | --- |
| `frontend/public/mascot/sakto.riv` | The Rive file the app loads. It's **generated from code** by `scripts/rive/build_sakto_riv.py` (run `python3 scripts/rive/build_sakto_riv.py`). |
| `frontend/public/rive/rive.wasm` | The Rive engine, served by the app itself. `npm install` keeps it in sync with the installed player (`frontend/scripts/sync-rive-wasm.mjs`). |
| `frontend/src/components/brand/RiveMascot.tsx` | Loads the file and drives the inputs. |
| `frontend/src/components/brand/Mascot.tsx` | The SVG fallback and the switch between the two. |
| `scripts/rive/sakto-parts.svg` | Sakto as layered, named parts, ready to import into the Rive editor. |

The generated file works, but its motion is simple: linear keyframes and no bones or meshes. A designer can do much better. Follow the contract below and replace `sakto.riv`.

## The contract (must match exactly)

- **Artboard:** `Sakto`, **210 × 224**, transparent background. Keep everything inside the bounds, including confetti and thinking dots.
- **State machine:** `Mascot`. The app plays only this one.
- **Inputs:**

| Input | Type | Values |
| --- | --- | --- |
| `state` | Number | `0` idle · `1` wave · `2` reading · `3` scanning · `4` thinking · `5` celebrating |
| `dark` | Bool | `true` when Sakto sits on a dark surface (dark theme, or the always-dark seaweed rail) |

The app sets `state` whenever its pose changes, and `dark` whenever the theme changes. Switching between any two states must look right. The generated file blends for 160 ms.

## The six states

All of them loop. Durations are what ships now; adjust them to taste.

| `state` | Pose | Used for | Motion today |
| --- | --- | --- | --- |
| 0 idle | Smile, arms down | Empty states, notifications | Gentle bob (4 px, 3.2 s) and a blink near the end of each loop |
| 1 wave | Smile, right arm up | Welcome, setup checklist | Bob, plus the arm waving -18° to +10° around the shoulder (156, 118) |
| 2 reading | Smile | Reading a resume or a cover letter | Pupils slide ±3 px, blink |
| 3 scanning | Flat mouth, magnifier | Checking a job's fit, searching job boards | Magnifier circles over the resume lines, pupils follow |
| 4 thinking | Small "o" mouth, three dots | Building a prep kit | Small bob, dots pulse in sequence |
| 5 celebrating | Open smile, arm up, confetti | Setup done, jobs found | Hop with squash and stretch from the feet (101, 210), confetti falls and fades |

Brand motion rule: one playful overshoot at most. Avoid constant jitter. Sakto sits next to text people are reading.

## Colours

| Part | Light | Dark (`dark` = true) |
| --- | --- | --- |
| Outline, arms, feet | `#10211B` | `#D1E6DB` |
| Thinking dots | `#54635C` | `#A8BDB3` |
| Face (eyes, mouths), magnifier outline | `#10211B` | `#10211B` (stays dark on the white sheet) |
| Sheet / fold | `#FFFFFF` / `#E7F0E9` | same |
| Cheeks | `#F2545B` at 45% | same |
| Resume lines | `#7DC242`, `#D2DDD4` | same |
| Accents (confetti, magnifier glass) | Mango `#FFB627`, watermelon `#F2545B`, calamansi `#7DC242` | same |

## Building it in the Rive editor

1. Create an artboard named `Sakto`, 210 × 224.
2. Import `sakto-parts.svg`. The group names (`body`, `eyes`, `pupils`, `armRight`, `lens`, `dots`, `confetti`, the mouths) match the nodes above.
3. Put the pivots where the table says: body at the feet, eyes at their centre, right arm at the shoulder.
4. Make one timeline per state. Hide the parts a state doesn't use: dots, confetti, `armUp`, the extra mouths, the lens.
5. Add a second layer for the theme, with `dark` switching the outline colours.
6. Create the `Mascot` state machine with the two inputs. Transitions go from every pose to every other, on `state == n`.
7. Export the runtime `.riv` and replace `frontend/public/mascot/sakto.riv`. Keep it small (under ~100 KB) and without text or images.

**Check it:**
- Run the app (`npm run dev`) and look at Home (wave), Add job (scanning), Interview prep (thinking), the setup wizard (wave → celebrating), and dark mode.
- With reduced motion on, the app deliberately shows the still SVG instead.

## Notes

- **Inputs vs data binding.** The current Rive player still supports state-machine inputs but has marked them deprecated in favour of data binding. If a future major version removes them, switch `RiveMascot.tsx` to a view model with the same two properties.
- **Fallback.** If the `.riv` file fails to load (blocked, old browser), the app quietly keeps the SVG for the rest of the visit.
