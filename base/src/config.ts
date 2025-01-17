import { isServer } from '@igrajs/base/state.js';

export const CONFIG = {
  server: `http://${isServer ? 'localhost' : window.location.hostname}:8080`,
};
