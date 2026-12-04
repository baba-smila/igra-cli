# Copilot Instructions for IGRAjs

## Architecture Overview

IGRAjs is a pnpm monorepo creative-coding framework for interactive visuals and generative art. It has exactly **4 packages**:

- **core** (`@igrajs/core`): runtime, `sketch()` factory, config loading, Vite dev server, the `igra` CLI (CAC), and the plugin/resource system. There is no separate cli/backend package — both live inside core.
- **audio** (`@igrajs/audio`): audio-analysis plugin (Web Audio analyser, BPM detection, frequency mapping, draw helpers).
- **body** (`@igrajs/body`): body-recognition plugin (TF.js pose detection + segmentation, POV tracking).
- **sketches** (`@igrajs/sketches`): sketch collection + animation subsystem; the canonical consumer.

**Authoritative per-package docs** (read these first):
- Root map: [AGENTS.md](../AGENTS.md)
- Per package: `AGENTS.md` (architecture), `IMPROVEMENTS.md` (verified bugs + findings), `README.md` (usage; sketches has none)
- Path-triggered rule cards: [.github/instructions/](instructions/)

## Build & Development Workflow

Root scripts (`e:\igrajs`):
- `pnpm run build:all` — build all packages (`pnpm -r run build`)
- `pnpm run clean:all` / `rebuild:all` — clean / clean+build
- `pnpm run lint` / `lint:fix` / `format`

Per-package build:
- `build` = `swc ./src -d ./dist` — **transpile only, no type checking**
- `watch` = `tsc -w` — type-watch during development
- VS Code task "Watch all" runs all package watchers in parallel

## CLI & Runtime Entry Points

- CLI bootstrap: [core/bin/run.js](../core/bin/run.js) (`node --import tsx/esm`) → [core/src/cli/](../core/src/cli/)
- Commands: `dev`, `run`, `raw`, `static`, `build`, `rebuild`, `embed`
- Sketch project config: `igra.config.ts` via `defineConfig()` from `@igrajs/core/config`
- Sketch definition: `export default sketch(settings, lifeFunc, options)`

## Plugin Architecture

- Plugins extend `Plugin<TAPI, TOptions>` ([core/src/internal/types/plugins/Plugin.ts](../core/src/internal/types/plugins/Plugin.ts)), declare a `resourceType`, and implement `init()` / `createInstance()`.
- Plugin instances are injected into sketch props (`props.audio`, `props.body`).
- Options/types split: `*.options.ts` / `*.types.ts` next to implementations, with `SketchPaths` UI bindings.

## Key Patterns to Preserve

IGRA targets desktop computers only. Do not design, adapt, or test the UI for mobile devices.

1. **ESM everywhere** — `"type": "module"`, `.js` suffixes on relative imports, barrel `index.ts` per folder.
2. **Globals** — `ASSETS` / `CONFIG` / `DEFAULTS` injected via Vite `define`; typed in [core/src/global.ts](../core/src/global.ts). Reference, never import.
3. **Node/browser boundary** — `core/src/execute/` + `core/src/cli/` are Node-side; `core/src/runtime/`, `art/`, `math/` are browser-side.
4. **Prototype extensions** — [core/src/extensions/](../core/src/extensions/) monkey-patches native types via side-effect imports; treat as load-bearing.

## Build Troubleshooting

- SWC does not type-check: type errors surface via `tsc -w` watchers / Problems panel, not builds.
- If imports between packages fail, build the dependency first (`pnpm run build:all`).
- Watchers must be running for cross-package changes to propagate in dev.

## UI MCP Context

For Blueprint + FlexLayout UI work, use this local MCP-ready context pack first:

- [.github/mcp-blueprint-flexlayout.md](mcp-blueprint-flexlayout.md)

