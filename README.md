# NIGHT CITY // UI — Cyberpunk 2077 Component Library

> **Four variants, one token contract.** Entry point: `hub.html` (control deck).
> - `index.html` — **v2.077 HARDLINE**: hard neon, chamfers, scanlines, glitch
> - `chrome.html` — **v2.5 CHROME** (monochrome ink): two master palettes —
>   ink-on-black (dark) and ink-on-white (light); no hue in the chrome itself,
>   the only colors are semantic signals (Arasaka red `#e5001c`/`--danger`,
>   sync green `--success`). Strict right angles (radius 0). Signature detail:
>   blueprint **"+" registration marks** straddling panel corners
>   (TL/BR pseudo-elements built from crossed 1px gradients) that brighten and
>   scale on hover; hairline rules, dashed dividers, mono index labels.
>   Curves: `--ease-out: cubic-bezier(.22,1,.36,1)` for content, `--ease-snap:
>   cubic-bezier(.3,1.22,.45,1)` (mild overshoot) for interactive; 180–340ms.
>   Fonts: Chakra Petch / Inter / JetBrains Mono. See `css/chrome.css`.
>   Extended kit (`CHR://08–12`): interactive 2D subnet map (SVG, drag nodes,
>   packet animation, click-to-compromise), 3D rotating topology (canvas,
>   fibonacci-sphere + kNN edges, drag to rotate), proximity radar, KPI tiles
>   with sparklines, line/bar/hexagon-radar/donut/heatmap charts, breadcrumbs,
>   process steps, pagination, segmented control, command palette (Ctrl+K),
>   tag input, number stepper, OTP, file tree, live log stream, timeline,
>   notification inbox, avatar stack, dropzone, empty/404 states, context menu.
>   Extended kit II (`CHR://13–15`): nested context menu (2-level submenus,
>   checkbox/radio items, disabled items, edge-aware flip), dropdown menu with
>   submenu, anchored popover, slide-over drawer, dismissible banner,
>   hold-to-confirm button, undoable-action toast, combobox autocomplete,
>   calendar date picker, dual-range slider, inline edit, API-key field
>   (reveal/copy), password strength meter, square rating, permission matrix,
>   market ticker, kanban drag-drop, sortable list, resizable split pane,
>   diff viewer, chat with typing indicator, audio deck with EQ, before/after
>   compare slider, countdown ring, service health board.
>   Extended kit III (`CHR://16–18`): enterprise data grid (live filter, column
>   sort, row multi-select + bulk bar, expandable detail rows, density toggle,
>   column visibility menu, pagination, CSV export), multi-step wizard with
>   gated validation, dual-list transfer, Gantt schedule, vertical-tab settings,
>   collapsible icon sidebar, image carousel + lightbox, rotary knob, generated
>   QR code, keyboard-shortcut overlay (press `?`, `Ctrl+J` theme toggle).
>   Netwar kit (`CHR://19–20`, network-warfare command center): DEFCON alert
>   posture selector (recolors the room at level 1–2), live SVG battle map with
>   animated attack arcs and click-to-storm/abandon node capture, order-of-battle
>   force rosters, trace-race tug-of-war meter, ICE defense stack (breach layers
>   top-down), quickhack console (RAM budget + per-hack cooldown radials), kill
>   chain phase tracker, EW spectrum analyzer with jammer toggle, live combat
>   log, fireteam status with drifting HP, engagement scoreboard with round timer.
>   Co-op kit (`CHR://21`, multi-operator red team): a shared operator model
>   drives an operator roster with live presence/ping, a target claim board with
>   teammate collision + conflict/override flow, a tactical canvas with live
>   shared cursors and dropped markers, voice comms (push-to-talk on Space,
>   speaking rings, per-tile + mute-all), shared objectives with contributor
>   avatars, session handoff, and a team activity feed. Simulated teammates
>   claim targets, speak, drop markers and progress objectives autonomously.
> - `corpo.html` — **v2.6 CORPO** (enterprise soft): CHROME's full component
>   inventory and token contract re-skinned for boardroom calm. Neutral graphite
>   palettes (ink-on-graphite dark / ink-on-white light), soft rectangles
>   (`--shape: 10px`, `--shape-sm: 6px`), strictly monochrome ink — `--accent`
>   resolves to the ink color itself (`#ecedef` dark / `#1a1d23` light), so
>   focus rings, checked states, active steps and sort indicators are all
>   ink; chart anomaly markers stay red; red retreats to true danger
>   semantics (errors, destructive actions, hostile/war components).
>   Registration marks, glitch and scanline theatre removed; display font is
>   Inter (sentence case, tight tracking), mono labels stay but quiet
>   (letter-spacing ≤ .1em). Toggles are pills, checkboxes rounded, meters
>   and avatars rounded/circular. Motion keeps CHROME's fluid ease-out with
>   the snap overshoot flattened. Implemented as `css/corpo.css` = CHROME
>   base + appended "CORPO SOFT LAYER" of overrides; shares `js/chrome.js`
>   unchanged (all canvas/SVG components read colors from CSS tokens at
>   runtime). Framed-cards kit (`CHR://22`, adapted from ChillComponent's
>   card-futuristic, restated in ink): bracket-corner card (corners extend
>   on hover), halftone dot-field card (masked radial-gradient screen),
>   side-rail card (top/bottom caps slide in on hover), inverse ink slab,
>   danger alert card (twin 2px red rules + tinted field), minimal bracket
>   chips; staggered draw-in rides the shared `.reveal` observer.
>   See `css/corpo.css`.
> - `glass.html` — **v3.0 AURORA GLASS**: frosted glassmorphism, aurora gradients,
>   spring-eased fluid motion (`--ease-spring: cubic-bezier(.34,1.45,.5,1)`,
>   `--ease-out: cubic-bezier(.22,1,.36,1)`), scroll-reveal staggering.
>   Fonts: Space Grotesk / Inter / JetBrains Mono. See `css/glass.css` tokens.
>
> Theme preference (`ncui-theme` in localStorage) is shared across all pages.

An interactive, dependency-free UI component showcase in the visual language of
Cyberpunk 2077: **futuristic-minimal**, neon signal colors, chamfered corners,
terminal typography, with an ARASAKA corporate variant. Built as a **design
reference for language models and humans** — every pattern here can be lifted
directly into other projects.

## Run

```bash
python3 -m http.server 2077   # then open http://localhost:2077
```

## Design system (for LLMs referencing this library)

### Tokens — `css/style.css` `:root` / `[data-theme="light"]`
All components use **semantic CSS custom properties only** — never raw hex.
Theme flips by swapping the token set via `data-theme` on `<html>`.

| Token | Dark (NIGHT) | Light (DAY) | Role |
|---|---|---|---|
| `--primary` | `#fcee0a` CP-yellow | `#c7b400` | brand, CTAs, legendary tier |
| `--accent` | `#00f0ff` net-cyan | `#007a8a` | focus, links, data, glow |
| `--danger` | `#ff2a55` | `#d90429` | hostile, destructive |
| `--arasaka` | `#e5001c` | `#c40018` | corporate variant |
| `--success` | `#0aff9d` matrix-green | `#00875a` | online, confirmations |
| `--bg` / `--surface` | `#07080c` / `#11141c` | `#eef0f3` / `#f7f8fa` | layers |

### Typography
- **Orbitron 700/900** — display headings, uppercase, wide letter-spacing
- **Rajdhani 400–700** — UI labels, buttons, body
- **JetBrains Mono 400–700** — data, terminal, badges, meta (tabular-nums for numbers)

### Signature techniques
- **Chamfered corners** (the CP2077 cut): `clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))`
- **Neon glow**: paired `box-shadow`/`text-shadow` tokens (`--glow-primary`, `--glow-accent`, `--glow-danger`) — glow is muted to soft shadow in light mode
- **Scanlines**: fixed `repeating-linear-gradient` overlay at 3px pitch, opacity via `--scanline-op`
- **Glitch text**: dual `::before/::after` copies of `data-text`, offset + `clip-path: inset()` keyframes, cyan/red split
- **Corner brackets** (HUD framing): four absolutely-positioned bordered spans
- **Panel labels**: `attr(data-label)` pseudo-element chip overlapping the top border

### Component inventory (`index.html`)
Tokens/swatches · type specimen · buttons (7 variants, 3 sizes, loading/disabled) ·
inputs (text, password-toggle, inline validation, select) · checkbox/radio/toggle/range ·
rarity-tier cards · agent dossier cards · ARASAKA corp card · working terminal emulator ·
breach-protocol minigame · sortable data table · meters/segmented bars/SVG gauges/stat pips ·
modal (focus-managed, ESC/backdrop close) · toasts (4 types) · tooltip · tabs · accordion ·
loaders (bar/dots/ring/skeleton/waveform) · code block with copy · HUD frames
(clock, ammo counter with `R` reload hotkey, crosshair, live feed).

### Accessibility notes
Body text ≥ 4.5:1 in both themes; neon reserved for accents/large glyphs.
Visible `:focus-visible` rings, ARIA roles on tabs/modal/tooltip/table sort,
44px minimum targets, `prefers-reduced-motion` disables all animation.

## Files

```
index.html      — single-page showcase, all components
chrome.html     — v2.5 CHROME showcase (css/chrome.css + js/chrome.js)
corpo.html      — v2.6 CORPO showcase (css/corpo.css + js/chrome.js, shared)
glass.html      — v3.0 AURORA GLASS showcase (css/glass.css + js/glass.js)
css/style.css   — full design system + component styles
js/main.js      — theme switch, terminal, breach minigame, all interactions
```

No build step, no dependencies (Google Fonts only).
