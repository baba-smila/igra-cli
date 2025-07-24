import { cac } from 'cac';
import chalk from 'chalk';
// import updateNotifier from 'update-notifier';
import pkg from '../package.json' with { type: 'json' };
import icon from 'log-symbols'
import { banner } from '@igrajs/core/internal/banner.js';
import { createRunCommand } from './run.js';

const cli = cac();

// updateNotifier({ pkg }).notify();

cli.command('').action(async () => {
    await banner();
    cli.outputHelp()
});

createRunCommand(cli, 'dev', 'Run the development server for the current project.');
createRunCommand(cli, 'run', 'Run the production server for the current project.');
createRunCommand(cli, 'raw', 'Run the raw production server for the current project - no UI will be visible.');

cli.help();
cli.version(pkg.version);
try {
    cli.parse();
}
catch (error) {
    if (error instanceof Error) {
        console.error(chalk.red(`${icon.error} Error: ${error.message}`));
    } else {
        console.error(chalk.red(`${icon.error} An unknown error occurred.`));
    }
    process.exit(1);
}