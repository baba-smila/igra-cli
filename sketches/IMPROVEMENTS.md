# @igrajs/sketches — Improvement List

Findings from a full architecture pass (2026-10-24). Verified against source. Tags: severity 🔴 high / 🟡 medium / 🟢 low · effort **S** <1h, **M** hours, **L** days.

## 🐛 Bugs & crash risks

| # | Item | Location | Sev | Effort |
| --- | --- | --- | --- | --- |
| 1 | **Unguarded plugin dereference in draw paths** — e.g. `this.audioAnalyser.metrics` passed straight into `solveEquations`; if the audio plugin/resource fails or is disabled, the sketch crashes mid-frame instead of degrading | [src/sacred/Sacred.ts](src/sacred/Sacred.ts) | 🔴 | M |
| 2 | **No error containment in async init chains** — `Animation.init()` does `await Promise.all(scenes.map(s => s.init(context)))`; one failing scene rejects the whole animation with no per-scene diagnostics | [src/animation/Animation.ts](src/animation/Animation.ts) | 🟡 | S |
| 3 | **Resource loading assumed to succeed** — `Layer.resource` is non-nullable and rendered without a loaded-check; a 404 video/image yields confusing canvas errors downstream | [src/animation/Layer.ts](src/animation/Layer.ts) | 🟡 | S |

## 🏛️ Architecture

| # | Item | Sev | Effort |
| --- | --- | --- | --- |
| 1 | **save/restore + transform chains duplicated everywhere** (43+ `d2.save()`/`restore()` pairs across sacred, drawing, animation, sketches). Extract a `withCanvasState(d2, {translate, rotate}, draw)` helper — ideally in core's canvas extensions, not here | 🟡 | M |
| 2 | **Per-scene offscreen canvases, no pooling** — every `Scene` allocates a full-size `RenderContext.createOffscreen(...)`; heavy with many scenes. Pool or share | [src/animation/Scene.ts:32](src/animation/Scene.ts#L32) | 🟡 | M |
| 3 | **`BodyDrawing` style dispatch is manual** — new styles mean new methods + wiring (`simple`, `splitOfTheSea`…). A strategy registry (like sacred's `getSacredType`) would scale better | [src/drawing/BodyDrawing.ts](src/drawing/BodyDrawing.ts) | 🟢 | M |
| 4 | **Sacred subclass boilerplate** — verify `FlowerOfLife`/`FruitOfLife` share all non-abstract code; extract any duplicated init patterns into the base | [src/sacred/](src/sacred/) | 🟢 | S |
| 5 | **Settings mutation** — exported `settings` objects are mutated at runtime (pane/HMR); nothing enforces immutability or change tracking at the sketch level | 🟢 | M |
| 6 | **Animation subsystem is dead weight right now** — no example sketch uses it; either add a showcase sketch (proves it works, documents it) or mark it experimental | 🟢 | S |

## 🔧 DX & Tooling

| # | Item | Sev | Effort |
| --- | --- | --- | --- |
| 1 | **`ASSETS` is untyped** — the single biggest sketch-authoring footgun. Fix belongs in core (generate `assets.d.ts` during `dirIndexObject`); tracked in [../core/IMPROVEMENTS.md](../core/IMPROVEMENTS.md) | 🔴 | M (core-side) |
| 2 | **`#*` import mapping is undiscovered** — great DX feature hidden in package.json `imports`; one comment or example per sketch family would help | 🟢 | S |
| 3 | **No tests** — acceptable for art sketches; the `animation/` timing/visibility math is pure enough to deserve a few | 🟢 | M |

## Priority shortlist

1. Guard plugin dereferences in draw paths (Bug-1) — one afternoon, eliminates the most common live crash.
2. Type the `ASSETS` global (DX-1, core-side) — better authoring across every sketch.
3. Extract the canvas-state helper (Arch-1) — biggest dedup win.
