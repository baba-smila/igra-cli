import { Args, Command, Flags } from '@oclif/core';
import * as vite from 'vite';
import { context } from '../../context.js';

export default class Run extends Command {
  static args = {
    dev: Args.string({
      description: 'Run development server',
      required: false,
    }),
    watch: Args.string({
      description: 'Run development server and watch for changes',
    }),
  };

  static description = 'Run an IGRA project'; // Description
  static summary =
    'Use this command to run an IGRA project by executing the command in the project root folder'; // Summary
  static usage = 'run [dev/watch]'; // Usage
  static hidden = false; // Hidden in help menu
  static strict = true; // Strict on arguments

  // <%= config.bin %> resolves to the executable name
  // <%= command.id %> resolves to the command name
  static examples = [
    '<%= config.bin %> <%= command.id %> --help',
    // Examples can be simple strings
    // Or objects that provide a description of the example command
    // {
    //   description: 'Force the command to execute',
    //   command: '<%= config.bin %> <%= command.id %> --force',
    // },
  ];

  // different aliases for the command - eg. shortcuts
  // static aliases = ['rum', 'urn'];

  // static flags = {
  //   // flag with no value (-f, --force)
  //   force: Flags.boolean({ char: 'f' }),
  //   // flag with a value (-n, --name=VALUE)
  //   name: Flags.string({ char: 'n', description: 'name to print' }),
  // };

  async run(): Promise<void> {
    const { args, flags } = await this.parse(Run);
    const isDev = !!args.dev || !!args.watch;
    const isWatch = !!args.watch;

    console.dir(context());
    return;

    // if (isDev) {
    //   // Run Vite in development mode
    //   await vite.build({
    //     mode: 'development',
    //     // other Vite options
    //   });
    // } else if (isWatch) {
    //   // Run Vite in watch mode
    //   await vite.build({
    //     mode: 'development',
    //     build: {
    //       watch: {},
    //     },
    //     // other Vite options
    //   });
    // } else {
    //   // Run Vite in production mode
    //   await vite.build({
    //     mode: 'production',
    //     // other Vite options
    //   });
    // }
  }
}
