import { InlineConfig } from '@igrajs/core/config/Config.js';
import { CAC } from 'cac';
import { loadCore } from '../loadCore.js';
import { createCLIInput } from '../common.js';

/**
 * Create a run command for the CLI. (dev, run, raw)
 *
 * @param cli
 * @param command
 * @param desc
 */
export function createRunCommand(cli: CAC, command: string, desc: string) {
  cli
    .command(`${command} [sketch]`, desc)
    .usage(
      `${command} [sketch] [options]

        Specify a sketch to serve as the main sketch in the index of the server.
        If not provided, first loaded sketch will be used.`,
    )
    .example(
      `igra ${command} mySketch [options]
        Specify a sketch to serve as the main sketch in the index of the server`,
    )
    .example(
      `igra ${command} [options]
        First sketch loaded will be used as the main sketch in the index of the server
        `,
    )
    .option(
      '-p, --project <path>',
      'Path to project folder (default: current folder)',
      { default: '.', type: [String] },
    )
    .option(
      '-c, --config <path>',
      'Path to config file (default: igra.config.{ts,js,json})',
      { default: 'igra.config.js', type: [String] },
    )
    .option('-l, --logLevel <level>', 'Log level (default: all)', {
      default: 'all',
      type: [String],
    })
    .option('--root <path>', 'Root directory (default: current folder)', {
      default: '.',
      type: [String],
    })
    .option('--port <port>', `Port to run on (default: ${InlineConfig.port})`, {
      default: InlineConfig.port,
      type: [Number],
    })
    .option(
      '--backendPort <port>',
      `Port for the backend server (default: ${InlineConfig.backend.port})`,
      { default: InlineConfig.backend.port, type: [Number] },
    )
    .option('--strictPort', 'Exit if port is already in use (default: false)', {
      default: false,
      type: [Boolean],
    })
    .option(
      '--strictBackendPort',
      'Exit if backend port is already in use (default: false)',
      { default: false, type: [Boolean] },
    )
    .option('--host <host>', 'Host to run on (default: localhost)', {
      default: 'localhost',
      type: [String],
    })
    .option('--open', 'Open browser on startup (default: true)', {
      default: false,
      type: [Boolean],
    })
    .option('--base <path>', 'Public base path (default: /)', {
      default: '/',
      type: [String],
    })
    .option('--throw', 'Throw full errors', { type: [Boolean] })
    .option('--debug', 'Debug mode', { type: [Boolean] })
    //.option('--noDev', "Ignore dev mode even if it's igra's development environment")
    .action(async (...args: any[]) => {
      const input = createCLIInput(...args);
      const core = await loadCore(input);

      await core[command](input);
    });
}
