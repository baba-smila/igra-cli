# Copilot Instructions for IGRAjs

## Architecture Overview

IGRAjs is a monorepo creative coding framework for building interactive visuals and generative art. It consists of:

- **core** (`@igrajs/core`): Central runtime, utilities, sketch system, and framework logic
- **cli** (`@igrajs/cli`): Command-line interface (`igra` command) using CAC framework  
- **backend** (`@igrajs/backend`): NestJS WebSocket server (port 1337) for real-time sketch communication
- **audio**, **body**: Feature plugins with specialized detection/analysis capabilities
- **sketches**, **boilerplate**: Example projects and templates using `igra.config.ts` for configuration

## Build & Development Workflow

**Root commands** (run from workspace root `e:\igrajs`):
- `npm run all:install` - Install all packages recursively
- `npm run all:build` - Build all packages (uses `tsx .sh/recursiveNpm.ts`)
- `npm run all:clean` - Clean all dist/build artifacts
- Watch tasks available in workspace: "Watch all" coordinates Watch cli/core/backend/body/audio/sketches in parallel

**Per-package build**:
Each package uses TypeScript with `tsc-alias` for path resolution:
```bash
cd core && npm run build      # tsc -b && tsc-alias
cd backend && npm run build   # npx nest build && tsc-alias
cd audio && npm run build     # tsc && tsc-alias
```

**Key files**:
- `tsconfig.json` (root): Configures path aliases (`@igrajs/core` → `./core/src`, etc.)
- Individual `tsconfig.json` per package with `"extends": "../tsconfig.build.json"`
- `webpack.config.js`: Asset bundling (SCSS compilation, file copying)
- `.sh/packAll.sh`: Parallel packaging script for distribution

## CLI & Runtime Entry Points

**CLI invocation** (`@igrajs/cli`):
- `igra dev [sketch]` - Development server with hot reload
- `igra run [sketch]` - Production server
- `igra raw [sketch]` - Production without UI
- Options: `-p` (project path), `-c` (config path), `--port` (default from `InlineConfig`)

**Sketch configuration** (`igra.config.ts`):
Each sketch project includes configuration via `defineConfig()`:
```typescript
export default defineConfig({
  main: 'sacred',  // Main sketch entry
  defaults: { background: '#000000' }  // Global defaults
});
```

## Plugin Architecture

Plugins extend core functionality (audio analysis, body recognition) by:
- Implementing plugin pattern in `src/PluginName.plugin.ts`
- Exporting services, options, and types separately
- Using feature modules (`audio/src/analyser/`, `body/src/poseDetection/`, etc.)

Example: `AudioAnalysis.plugin.ts` → `AudioAnalyser.ts` + `AudioAnalysis.options.ts`

## Type Paths & Imports

**Path resolution** uses TypeScript path mapping:
```typescript
import { defineConfig } from '@igrajs/core/config';
import type { SketchOptions } from '@igrajs/core/runtime/types/SketchOptions';
```

Keep imports within scoped packages to avoid circular dependencies:
- Core utilities use barrel exports (`export * from './file.js'`)
- Plugins are self-contained modules with independent builds
- Runtime types exported from `core/src/runtime/`

## Key Patterns to Preserve

1. **Monorepo structure**: Each package is independently publishable with `package.json` and `tsconfig.json`
2. **TypeScript configuration**: Always use `tsc-alias` after compilation to resolve path aliases in `.js` output
3. **ES modules**: All packages use `"type": "module"` for native ES module support
4. **Global types**: Injected via `core/src/global.ts` (ASSETS, DEFAULTS for runtime)
5. **NestJS backend**: WebSocket gateway for sketch communication; services handle sketch settings/presets
6. **Asset pipeline**: SCSS files copied and compiled via webpack (see `webpack.config.js`)

## Build Troubleshooting

- If imports fail, ensure `npm run build` was run in dependent packages first
- Path aliases only work in TypeScript; verify `tsc-alias` runs post-compilation
- For fresh builds: `npm run all:clean && npm run all:install && npm run all:build`
- Watch mode rebuilds only changed files; full `tsc -b` rebuilds on tsconfig changes

## Workspace Folders

The workspace is split across multiple folder roots for independent development:
- `e:\igrajs\cli`, `e:\igrajs\core`, `e:\igrajs\backend`, etc. are separate VS Code workspace folders
- Root-level tasks coordinate multiple folders via `dependsOn`
- Each folder can be developed independently or as part of the monorepo

## UI MCP Context

For Blueprint + FlexLayout UI work, use this local MCP-ready context pack first:

- `.github/mcp-blueprint-flexlayout.md`
