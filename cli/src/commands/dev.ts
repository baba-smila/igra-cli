import { Command } from '@oclif/core';
import { Base } from '../base.js';
import { loadCore } from '../loadCore.js';

export default class Dev extends Command {
  static summary = 'Run the development server for the current project.';
  static usage = 'dev [sketch]'; // Usage

  static override args = { ...Base.args };
  static override flags = { ...Base.flags };
  static examples = [...Base.examples];

  async run(): Promise<void> {
    const input = await this.parse(this.constructor as any);
    const core = await loadCore(input);

    await core['dev'](input);
  }

  async catch(error) {
    await Base.catch(this, await this.parse(this.constructor as any), error);
  }
}
