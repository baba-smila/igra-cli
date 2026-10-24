# IGRAjs — Monorepo Agent Guide

IGRAjs is a **pnpm monorepo** for a creative-coding framework: interactive visuals and generative art in TypeScript. Everything is ESM (`"type": "module"`).

## Packages

There are exactly **4 packages**. No separate `cli/`, `backend/`, or `boilerplate/` packages exist — the CLI and server live inside `core`.

| Package | Path | Role |
| --- | --- | --- |
| `@igrajs/core` | [core/](core/) | Runtime, `sketch()` factory, config loading, Vite dev server, `igra` CLI, plugin/resource system, utilities |
| `@igrajs/audio` | [audio/](audio/) | Audio-analysis plugin: Web Audio analyser, BPM/beat detection, frequency→array mapping, canvas draw helpers |
| `@igrajs/body` | [body/](body/) | Body-recognition plugin: TF.js pose detection + body segmentation, observer model, POV/distance tracking |
| `@igrajs/sketches` | [sketches/](sketches/) | Sketch collection and animation subsystem; consumes all of the above; the canonical usage exemplar |

Each package has:
- **AGENTS.md** — thick architecture deep-dive (start here when working in that package)
- **IMPROVEMENTS.md** — verified bugs, architecture findings, DX issues (severity + effort tagged)
- **README.md** — usage-facing docs (all packages except sketches)

Path-triggered rule cards live in [.github/instructions/](.github/instructions/) and auto-attach per folder.

## Big-picture flow

1. `igra dev|run` ([core/bin/run.js](core/bin/run.js) → [core/src/cli/](core/src/cli/)) boots `ExecutionContext`.
2. `ExecutionContext` finds `igra.config.ts`, discovers sketches, resolves paths, and wires Vite (multi-page app, asset dirs, HMR, globals).
3. The browser loads a sketch entry → `sketch(settings, lifeFunc, options)` builds a `SketchContext` → `SketchRuntime` initializes plugins/resources and runs the render loop.
4. Plugins (audio, body) extend the `Plugin` base class, declare a `resourceType`, and their instances are injected into sketch props (`props.audio`, `props.body`).

## Build & development

- pnpm workspace ([pnpm-workspace.yaml](pnpm-workspace.yaml)); `@igrajs/core` is linked locally via `overrides`.
- Root scripts: `build:all` (`pnpm -r run build`), `rebuild:all`, `clean:all`, `lint`, `lint:fix`, `format`.
- Per package: `build` = `swc ./src -d ./dist` (**transpile only — no type checking**), `watch` = `tsc -w`.
- VS Code task **"Watch all"** runs the `tsc -w` watchers for all packages in parallel.

## Cross-cutting conventions

- Barrel `index.ts` per folder; relative imports keep `.js` suffixes (ESM).
- Options/types split: `*.options.ts` / `*.types.ts` sit next to their implementation.
- Globals `ASSETS` / `CONFIG` / `DEFAULTS` are injected via Vite `define` at dev-server time; typed in [core/src/global.ts](core/src/global.ts). Reference them — never import them.
- The server side ([core/src/execute/](core/src/execute/), [core/src/cli/](core/src/cli/)) runs in Node; the runtime side ([core/src/runtime/](core/src/runtime/), art, math) runs in the browser. Keep the boundary clean.
