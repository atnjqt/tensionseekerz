# AGENTS.md — Tension Seekerz Tennis Game

This file provides AI coding agents (Codex, Claude, Cursor, Copilot, etc.) with full context about this repository: what it is, how it is structured, how to run and build it, and the rules to follow when making changes.

---

## Project Overview

**Tension Seekerz** is a browser-based pong-style tennis game built for the Tension Seekerz tennis community (`tensionseekerz.net`). Players control the Tension Seekerz logo character and must deflect fireballs launched by the opponent character "Flêvorful" (a hot-sauce brand mascot).

- **App name:** `tensionseekerz-game`
- **Live URL:** `https://www.ejacquot.com/tensionseekerz`
- **Tech stack:** React 18, Vite 5, pure CSS, `requestAnimationFrame` game loop
- **Deployment target:** AWS S3 (static hosting) + CloudFront CDN, served under the `/tensionseekerz/` sub-path of `www.ejacquot.com`
- **Author:** Etienne Jacquot
- **Licenses:** MIT (source code) · CC BY-NC-ND 4.0 (assets)

---

## Repository Structure

```
/
├── index.html              # SPA entry point — single <div id="root">
├── vite.config.js          # Vite config; base path = "/tensionseekerz/"
├── eslint.config.js        # Flat ESLint config (ESLint 9)
├── package.json            # Scripts: dev | build | lint | preview
├── public/                 # Static assets copied verbatim to dist/
└── src/
    ├── main.jsx            # React DOM root mount
    ├── App.jsx             # Root component — owns gameState & score FSM
    ├── App.css             # All component styles (no CSS modules)
    ├── index.css           # Global reset + html/body/root base styles
    ├── assets/
    │   ├── tensionseekerz.png   # Player paddle sprite / logo
    │   └── hotsauce-flevorful.png  # Opponent paddle sprite
    ├── components/
    │   ├── StartScreen.jsx  # Pre-game matchup + instructions screen
    │   └── Game.jsx         # Core game loop component
    └── hooks/
        └── useIsMobile.js   # Responsive breakpoint hook (default 768 px)
```

---

## Architecture & Key Decisions

### Game State Machine (`App.jsx`)
Three states controlled by a `useState` string:
- `'start'` → renders `<StartScreen />`
- `'playing'` → renders `<Game />`
- `'gameover'` → renders an inline game-over panel with final score

### Game Loop (`Game.jsx`)
- Runs entirely inside `requestAnimationFrame` via `useEffect`.
- All mutable game state that must be read *synchronously* inside the loop (ball position, player position, lives, score, speed multiplier) is mirrored into `useRef` values to avoid stale-closure bugs.
- `setBall`, `setPlayerPos`, `setOpponentPos`, `setScore`, and `setLives` still drive React renders — the refs are *read-only* mirrors for the rAF callback.
- The loop is started/stopped by the `ready` flag, which is set to `true` after the container `<div>` has been measured with `getBoundingClientRect()`.

### Responsive Layout — Two Orientations
`useIsMobile` (768 px breakpoint via `window.innerWidth`) switches the entire game between two modes:

| Mode | Axis of play | Player paddle | Opponent paddle |
|------|-------------|---------------|-----------------|
| **Desktop** (> 768 px) | Horizontal — ball moves left ↔ right | Left edge, moves ↕ | Right edge, moves ↕ |
| **Mobile** (≤ 768 px) | Vertical — ball moves up ↕ down | Bottom edge, moves ↔ | Top edge, moves ↔ |

### Controls
- **Keyboard (desktop):** Arrow keys and WASD.
- **Touch / mouse:** `touchstart` / `touchmove` / `mousedown` / `mousemove` on the game container div. Position is tracked in `touchTarget` ref and the player snaps to it each frame.

### AI Opponent
Simple proportional-chase AI: each frame moves toward the ball center at `4 + speedMultiplier` px/frame, dampened by a factor of `0.85` to prevent perfect tracking.

### Scoring & Difficulty
- Deflecting the ball: **+1 point**.
- Ball passing the opponent: **+2 bonus points**.
- Every **5 points** `speedMultiplier` increases by `0.1`, applied to both ball speed and AI speed.
- Missing the ball costs one of 3 **lives**; 0 lives → `onGameOver(score)` → `'gameover'` state.

### Vite Base Path
`vite.config.js` sets `base: '/tensionseekerz/'`. **All asset references must remain relative** (Vite handles this). Do not hardcode absolute `/` paths for assets.

---

## Development

### Prerequisites
- Node.js ≥ 18
- npm (lockfile is `package-lock.json` — do **not** switch to yarn or pnpm)

### Install & Run
```bash
npm install
npm run dev       # Vite dev server — hot reload on http://localhost:5173/tensionseekerz/
```

### Lint
```bash
npm run lint      # ESLint 9 flat config
```
Do not disable ESLint rules inline unless absolutely necessary. Fix warnings; do not suppress them.

### Preview Production Build Locally
```bash
npm run build
npm run preview   # Serves dist/ at http://localhost:4173/tensionseekerz/
```

---

## Build & Deploy to AWS S3 + CloudFront

The SPA is deployed as static files into a **sub-folder** (`/tensionseekerz/`) of an existing S3 bucket (`www.ejacquot.com`) that also hosts other content. CloudFront sits in front.

```bash
export AWS_PROFILE=atn-developer
export AWS_CLOUDFRONT_ID=E3S1U2PUIOZIRW
export AWS_S3_BUCKET=www.ejacquot.com

# 1. Build
npm run build

# 2. Sync built files to S3 sub-folder
aws s3 sync dist/ s3://$AWS_S3_BUCKET/tensionseekerz/ \
  --delete \
  --profile=$AWS_PROFILE

# 3. Fix CSS content-type (S3 sometimes mis-detects it)
aws s3 sync dist/assets/ s3://$AWS_S3_BUCKET/tensionseekerz/assets/ \
  --exclude "*" --include "*.css" \
  --content-type "text/css" \
  --profile=$AWS_PROFILE

# 4. Fix JS content-type
aws s3 sync dist/assets/ s3://$AWS_S3_BUCKET/tensionseekerz/assets/ \
  --exclude "*" --include "*.js" \
  --content-type "application/javascript" \
  --profile=$AWS_PROFILE

# 5. Invalidate CloudFront cache
aws cloudfront create-invalidation \
  --distribution-id $AWS_CLOUDFRONT_ID \
  --paths "/tensionseekerz/*" \
  --profile=$AWS_PROFILE
```

### Important S3 / CloudFront notes for agents
- This is a **SPA with no client-side router** — there are no sub-routes. The app lives entirely at `/tensionseekerz/index.html`. Do **not** add React Router or any hash/history routing without also updating the CloudFront error-page configuration.
- The S3 bucket is **not** configured for static website hosting (it is served via CloudFront with OAC). Do not assume S3 website-hosting redirect rules are available.
- The CloudFront distribution ID is `E3S1U2PUIOZIRW`. Cache invalidation is path-scoped to `/tensionseekerz/*`.
- Content-type re-sync steps (steps 3 & 4 above) are required on every deploy because Vite emits hashed filenames and `aws s3 sync` can mis-detect MIME types.

---

## Coding Conventions

- **Framework:** React 18 with JSX. Functional components only — no class components.
- **Styling:** Plain CSS files (`App.css`, `index.css`). No CSS modules, no Tailwind, no styled-components. Add new styles to `App.css`; only truly global/reset rules belong in `index.css`.
- **No external runtime dependencies** beyond `react` and `react-dom`. Do not add libraries without explicit approval.
- **Game loop:** Keep all per-frame logic inside `Game.jsx`. Do not move physics into a separate worker or external library.
- **Refs vs state:** Use `useRef` for values read synchronously inside the rAF loop; use `useState` for values that must trigger a re-render (score, lives, positions for rendering).
- **Asset imports:** Import images as ES module imports at the top of the file (Vite handles hashing). Do not use `public/` for game sprites.
- **No TypeScript:** The project is plain JS/JSX. Do not convert files to `.ts`/`.tsx`.
- **Linting:** Code must pass `npm run lint` with zero errors before any PR or deployment.
- **No test framework is configured.** If adding tests, use Vitest (it is Vite-native) and add a `test` script to `package.json`.

---

## File-by-File Change Guidelines

| File | Notes for agents |
|------|------------------|
| `index.html` | Keep `maximum-scale=1.0, user-scalable=no` — prevents iOS double-tap zoom during gameplay. Keep Inter font preconnect links. |
| `vite.config.js` | Do **not** change `base`. It must stay `'/tensionseekerz/'` to match the S3 sub-folder and CloudFront path. |
| `src/index.css` | Keep `overflow: hidden` and `position: fixed` on `html, body` — required to prevent scroll bounce on iOS during touch gameplay. |
| `src/App.css` | Brand colours: lime-green `#c3f73a` (Tension Seekerz accent), dark navy `#1a1a2e` (background/text), hot-orange `#ff6b35` (Flêvorful / heat accent). |
| `src/App.jsx` | Owns the `gameState` FSM. Score is lifted here and passed down to `<Game>` via `onGameOver`. |
| `src/components/Game.jsx` | Physics constants (`BALL_SIZE`, `PLAYER_SPEED`, `INITIAL_BALL_SPEED`, `SPEED_INCREMENT`) are at the top of the file — adjust there, not inline. |
| `src/hooks/useIsMobile.js` | Breakpoint default is `768`. If the breakpoint needs to change, update the default parameter — do not hardcode a new value in call sites. |
| `src/assets/` | Assets are CC BY-NC-ND 4.0 licensed. Do not modify, replace, or redistribute them without permission. |

---

## Out of Scope (Do Not Do)

- Do not add a back-end, API, database, or server-side rendering.
- Do not add a service worker or PWA manifest unless explicitly requested.
- Do not add analytics or tracking scripts.
- Do not modify `LICENSE.md` or `LICENSE-ASSETS.md`.
- Do not commit `dist/`, `node_modules/`, or any AWS credentials.
- Do not change the `private: true` flag or publish this package to npm.
