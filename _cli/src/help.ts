import { Help } from '@oclif/core';
import { banner } from '@igrajs/core/internal/banner.js';

export default class CustomHelp extends Help {
  async showHelp(args: string[]) {
    await banner();
    super.showHelp(args);
  }
}
