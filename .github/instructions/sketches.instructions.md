---
description: "Working rules for @igrajs/sketches (sketch collection + animation subsystem)"
applyTo: "sketches/**"
---

# @igrajs/sketches rules

- A sketch is `export default sketch(settings, lifeFunc, options)` — keep that shape; see `core` AGENTS.md for the lifecycle contract.
- Reference assets via the `ASSETS` global. It is typed `any`: a typo in an asset key fails **only at runtime** — double-check keys against `assets/`.
- Plugins/resources declared in settings are optional at runtime — guard `audio` / `body` before dereferencing in draw code.
- Local `#*` imports map to `src/*` via the package.json `imports` field; use them instead of long relative chains.
- Reuse the established canvas pattern (`d2.save()` → transform → draw → `d2.restore()`); don't introduce ad-hoc state leaking.
- Pattern guide: [sketches/AGENTS.md](../../sketches/AGENTS.md). Findings: [sketches/IMPROVEMENTS.md](../../sketches/IMPROVEMENTS.md).
