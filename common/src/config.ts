import { isServer } from '@igrajs/common/state';

export const CONFIG = {
  server: `http://${isServer ? 'localhost' : window.location.hostname}:8080`,
};
