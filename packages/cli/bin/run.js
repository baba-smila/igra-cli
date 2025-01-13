#!/usr/bin/env node

// eslint-disable-next-line unicorn/prefer-top-level-await
(async () => {
  process.env.VITE_CJS_IGNORE_WARNING = 'true';
  const oclif = await import('@oclif/core');
  await oclif.execute({ dir: __dirname });
})();
