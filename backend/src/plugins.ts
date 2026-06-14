// import path from 'path';
// import fs from 'fs';
// import { Provider } from '@nestjs/common';
// import { searchFilesSync } from '@igrajs/core/file.js';

// export let pluginProviders: Provider[] = [];

// export function loadPluginProviders() {
//   const pluginsPath = getPluginsPath();

//   if (!pluginsPath) return [];

//   // Search for any file that ends with '.backend.js' or '.backend.ts'
//   const providerFiles = searchFilesSync('*.backend.js', pluginsPath);

//   for (const file of providerFiles) {
//     const providerPath = path.join(pluginsPath, file);
//     try {
//       const module = require(providerPath);

//       if (module.default && typeof module.default === 'function')
//         pluginProviders.push(module.default);
//     } catch (e) {}
//   }
// }

// function getPluginsPath() {
//   let location = getClosest('plugins');

//   if (fs.existsSync(location)) return location;

//   location = path.join(__dirname, '../../../node_modules');

//   if (fs.existsSync(location)) return location;

//   return null;
// }

// function getClosest(name: string, n = 1) {
//   let dir = path.resolve('.');
//   let match: string;

//   do {
//     const file = path.join(dir, name);
//     if (fs.existsSync(file) && !--n) match = file;
//     dir = path.join(dir, '..');
//   } while (!match);

//   return match;
// }
