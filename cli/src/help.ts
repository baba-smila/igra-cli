import { Command, Help } from '@oclif/core';
import { banner } from './banner.js';

export default class CustomHelp extends Help {
  async showHelp(args: string[]) {
    banner();
    super.showHelp(args);
  }

  protected override description(c: Command.Loadable): string {
    return c.description.replaceAll('igra', 'IGRA');
  }

  protected override formatCommand(command: Command.Loadable): string {
    return command.description.replaceAll('igra', 'IGRA');
  }
}
