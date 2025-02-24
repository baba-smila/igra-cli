import config from './igra.config.js';
import * as vite from 'vite';

if (config instanceof Promise) vite.build(await config);
else vite.build(config as unknown);
