import { findClosest } from './file.js';

export function loadExternalModule(modulePath: string) {
  const externalNodeModules = findClosest(modulePath, 'node_modules');

  process.env.NODE_PATH = `${externalNodeModules}:${process.env.NODE_PATH || ''}`;

  // Ensure the new NODE_PATH is recognized
  require('module').Module._initPaths();

  return require(modulePath);
}
