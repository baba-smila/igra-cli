# IGRA project guide

- This project uses IGRAjs for creative coding. Render artwork on the sketch
  canvas and use IGRA settings and bindings for controls, not custom DOM UI.
- Sketches live in `src/sketches/<name>/`; each exports
  `sketch(settings, lifeFunc, options)` from its entry file. Use the existing
  starter sketch as the local example and keep settings plain and serializable.
- `igra.config.ts` or `igra.config.js` configures the project. `ASSETS`,
  `CONFIG`, and `DEFAULTS` are globals supplied by IGRA; do not import them.
- Declare plugin settings and resources in the sketch settings and register
  plugin and resource classes in the third `sketch()` argument. Guard optional
  plugin and resource values before using them.
- Install dependencies before running `npm run dev`, `npm run run`, or
  `npm run build`. Use the project's existing package manager and language.
- Keep changes focused, preserve existing sketch behavior, and verify changes
  with relevant checks and the dev server when visual behavior changes.
