---
description: "Working rules for @igrajs/core (runtime, CLI, Vite execution)"
applyTo: "core/**"
---

# @igrajs/core rules

- ESM everywhere: keep `.js` suffixes on relative imports; every folder has a barrel `index.ts`.
- Build is SWC (transpile only, **no type checking**). Run the `tsc -w` watch task or check Problems before declaring work done.
- Two worlds: `src/execute/` + `src/cli/` run in **Node** (server/CLI); `src/runtime/`, `src/art/`, `src/math/`, `src/extensions/` run in the **browser**. Never import Node APIs from browser modules or vice versa.
- Globals `ASSETS` / `CONFIG` / `DEFAULTS` are injected via Vite `define` — reference them, never import them.
- `src/extensions/` monkey-patches native prototypes via side-effect imports. Do not add new patches without explicit approval.
- `src/const.ts` carries `//@ts-nocheck` — don't copy that pattern to other files.
- Deep architecture: [core/AGENTS.md](../../core/AGENTS.md). Known findings: [core/IMPROVEMENTS.md](../../core/IMPROVEMENTS.md).
