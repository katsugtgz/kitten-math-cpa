# Kitten Math architecture

The [README](../README.md) covers what the game does. This page covers how it is put together.

## Two pages, one build

| Page | Entry | What it is |
|---|---|---|
| `/` | `index.html` → `src/landing/main.tsx` | Landing page. Its ten-frame, flash card and number bond are the game's own components. |
| `/play/` | `play/index.html` → `src/main.tsx` | The game. This is also where the installed app opens. |

All asset paths are relative (`base: './'`), so the same build works at a domain root and under `/kitten-math-cpa/` on GitHub Pages.

## Source

```
src/
├── domain/                  # Pure, deterministic math models (Zero DOM/React dependencies)
│   ├── ten-frame.ts         # Cell grid representation, capacity & counter manipulation
│   ├── subitize.ts          # Subitizing problem generator with pedagogical distributions
│   ├── number-bond.ts       # Part-Part-Whole bond generator with "Friends of Ten"
│   ├── equation.ts          # Arithmetic equation generator with bridging-ten logic
│   └── types.ts             # Domain interfaces and immutable types
├── state/                   # Redux-style immutable state machine
│   ├── game-reducer.ts      # Pure game reducer (frozen transitions, 0 side effects)
│   ├── progression.ts       # Scoring, multiplier, streak milestones & scaffolding
│   └── types.ts             # Game actions, state schema & mode contracts
├── services/                # External services & hardware interfaces
│   └── sound-service.ts     # Procedural Web Audio API sound synthesizer
├── components/              # Presentation layer (React 18 + Tailwind CSS)
│   ├── concrete/            # TenFrameGrid, PaperTray, TactileCounter
│   ├── pictorial/           # KittenCard, PictorialModeView
│   ├── abstract/            # NumberBondTree, EquationDisplay, VirtualKeypad
│   ├── hud/                 # Header, StageSelector, ScoreBar, CelebrationModal
│   ├── common/              # KittenMascot, AnimatedNumber, TypoText
│   └── pwa/                 # InstallBanner
└── test/                    # Test environment configuration (jsdom, AudioContext mocks)
```

- `domain/` holds pure functions with no React or DOM, so the maths is tested on its own.
- `state/` is one reducer with immutable state. Components send actions and never change the score themselves.
- `services/sound-service.ts` generates every sound with the Web Audio API. There are no audio files.

## How practice adapts

- Four stages: 1 to 5, 1 to 10, 11 to 19, then 1 to 20 mixed.
- Two wrong answers in a row bring up a hint, such as looking at the full row of five.

## Offline

`vite-plugin-pwa` precaches every file at build time. `src/services/register-sw.ts` registers the service worker from both pages.

## Checks

| Command | Checks |
|---|---|
| `npm run lint` | ESLint, no warnings allowed |
| `npm run typecheck` | TypeScript in strict mode |
| `npm test` | Unit and component tests (Vitest) |
| `npm run e2e` | Browser tests, including offline play and a 360 px screen (Playwright) |
| `npm run doctor` | React Doctor |

CI runs all of them on each pull request. Merging to `main` publishes to GitHub Pages.
