import { Command } from '@oclif/core';
import { Base } from '../base.js';
import { loadCore } from '../loadCore.js';

export default class Run extends Command {
  static summary = 'Run the production server for the current project.';
  static usage = 'run [sketch]'; // Usage

  static override args = { ...Base.args };
  static override flags = { ...Base.flags };
  static examples = [...Base.examples];

  async run(): Promise<void> {
    const input = await this.parse(this.constructor as any);
    const core = await loadCore(input);

    await core['run'](input);
  }

  async catch(error) {
    await Base.catch(this, await this.parse(this.constructor as any), error);
  }
}
