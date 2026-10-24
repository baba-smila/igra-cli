---
description: "Working rules for @igrajs/body (pose + segmentation plugin)"
applyTo: "body/**"
---

# @igrajs/body rules

- Keep the split: `BodyRecognitionPlugin` is the factory; `BodyRecognition` is the instance, delegating to `PoseDetection` / `BodySegmentation` (both extend core's `Renderer` base class with auto-interval `render()`).
- The TF.js backend is **global process state** (`_global.tfInitialized`) — never re-initialize it per instance.
- `getObservers()` / `getPOV()` throw when pose detection is disabled — guard or handle at call sites.
- MediaPipe scripts load through the `mediaPipe.ts` cache; there is no unload/reset path.
- Distance/POV math assumes a hardcoded focal length (`focalLength = 4`) — treat results as approximate unless calibrated.
- `BodyRecognition.backend.ts` is dead (fully commented out) — don't import or revive it without a decision.
- Deep architecture: [body/AGENTS.md](../../body/AGENTS.md). Known findings: [body/IMPROVEMENTS.md](../../body/IMPROVEMENTS.md).
