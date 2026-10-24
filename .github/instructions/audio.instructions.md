---
description: "Working rules for @igrajs/audio (audio-analysis plugin)"
applyTo: "audio/**"
---

# @igrajs/audio rules

- Keep the split: `AudioPlugin` is the factory/config/UI-paths container; `AudioAnalyser` is the runtime metrics engine. Don't merge them.
- Tunables live in `*.options.ts` (type + defaults + `SketchPaths` bindings) — not inline in classes.
- The update loop is a **manual interval** (default 50 ms) inside `AudioAnalyser.init()` — this package does **not** use core's `Renderer` base class (that's the body plugin's pattern).
- Known live bugs — verify before trusting behavior: `guitarHigh` range inverted (`[500, 100]`), `onUpdated` Subject never emits, `value.map()` relies on core's Number prototype extension. Details: [audio/IMPROVEMENTS.md](../../audio/IMPROVEMENTS.md).
- Depends only on `@igrajs/core`. Never import `sketches` or `body` here.
- Deep architecture: [audio/AGENTS.md](../../audio/AGENTS.md).
