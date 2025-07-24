import { InlineConfig } from '@igrajs/core/config/IgraConfig.js';
import { Args, Command, Flags } from '@oclif/core';
import { CommandError, ParserOutput } from '@oclif/core/interfaces';

export abstract class Base {
  static args = {
    sketch: Args.string({
      name: 'sketch',
      description:
        'Specify a sketch to serve as the main sketch in the index of the server. If not provided, first sketch will be used.',
      required: false,
    }),
  };

  static examples = [
    {
      description:
        'First sketch detected will be used as the main sketch in the index of the server',
      command: '<%= config.bin %> <%= command.id %>',
    },
    {
      description:
        'Specify a sketch to serve as the main sketch in the index of the server',
      command: '<%= config.bin %> <%= command.id %> my-sketch',
    },
  ];

  static flags = {
    project: Flags.string({
      char: 'p',
      description: 'Path to project folder (default: current folder)',
    }),
    config: Flags.string({
      char: 'c',
      description: `Path to config file (default: igra.config.{ts,js,json})`,
    }),
    root: Flags.string({
      description: 'Root directory (default: current folder)',
    }),
    port: Flags.string({
      description: `Port to run on (default: ${InlineConfig.port})`,
    }),
    strictPort: Flags.boolean({
      description: 'Exit if port is already in use (default: false)',
    }),
    backendPort: Flags.string({
      description: `Port for the backend server (default: ${InlineConfig.backend.port})`,
    }),
    strictBackendPort: Flags.boolean({
      description: 'Exit if backend port is already in use (default: false)',
    }),
    host: Flags.string({
      description: 'Host to run on (default: localhost)',
    }),
    open: Flags.boolean({
      description: 'Open browser on startup (default: true)',
    }),
    base: Flags.string({ description: 'Public base path (default: /)' }),
    logLevel: Flags.string({
      char: 'l',
      description: 'Log level (default: all)',
    }),
    help: Flags.help({ char: 'h' }),
    throw: Flags.boolean({ description: 'Throw full errors' }),
    debug: Flags.boolean({ description: 'Debug mode', hidden: true }),
    build: Flags.boolean({
      description: "Force build mode in igra's development environment",
      hidden: true,
    }),
  };

  static async catch(
    command: Command,
    output: ParserOutput,
    error: CommandError,
  ) {
    const { flags } = output;

    console.log();
    console.log(
      `\x1b[31mERROR: Could not ${command.constructor['summary'].toLowerCase()}\x1b[33m`,
    );
    console.log();
    if (flags.throw) console.dir(error);
    else console.log(error.message);
    console.log();
  }
}
