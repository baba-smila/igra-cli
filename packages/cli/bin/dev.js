#!/usr/bin/env node_modules/.bin/ts-node
// eslint-disable-next-line node/shebang, unicorn/prefer-top-level-await
(async () => {
  process.env.VITE_CJS_IGNORE_WARNING = 'true';
  const oclif = await import('@oclif/core');
  await oclif.execute({ development: true, dir: __dirname });
})();
