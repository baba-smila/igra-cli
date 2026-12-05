import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { cac } from 'cac';
import { createCreateCommand } from './commands/create.js';
import { supportsCore } from './compatibility.js';
import { findProject, resolveCore } from './project.js';

const args = process.argv.slice(2);
if (args[0] === 'create') {
  const cli = cac('igra');
  createCreateCommand(cli);
  cli.help();
  try {
    cli.parse();
  } catch (error) {
    console.error(`Error: ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  }
} else if (args[0] === '--version' || args[0] === '-v') {
  const manifest = JSON.parse(
    await readFile(new URL('../package.json', import.meta.url), 'utf8'),
  ) as { version: string };
  console.log(manifest.version);
} else if (args.length === 0 || args[0] === '--help' || args[0] === '-h') {
  console.log(
    'IGRA: create projects and sketches, or run project-local tooling.\n\nCommands: create, dev, run, static, build, rebuild, embed',
  );
} else {
  try {
    const rootIndex = args.indexOf('--root');
    const rootArg =
      rootIndex >= 0
        ? args[rootIndex + 1]
        : args.find((arg) => arg.startsWith('--root='))?.slice(7);
    if ((rootIndex >= 0 && (!rootArg || rootArg.startsWith('-'))) || args.includes('--root=')) {
      throw new Error('--root requires a path.');
    }
    const project = await findProject(resolve(rootArg ?? '.'));
    const core = await resolveCore(project);
    if (typeof core.manifest.version !== 'string' || !supportsCore(core.manifest.version)) {
      throw new Error(
        `Project core ${String(core.manifest.version)} is not compatible with this launcher. Update the global CLI or project core.`,
      );
    }
    const bin = core.manifest.bin;
    const entry =
      typeof bin === 'string'
        ? bin
        : typeof bin === 'object' && bin !== null && 'igra' in bin
          ? bin.igra
          : undefined;
    if (typeof entry !== 'string') {
      throw new Error(
        'The project core has no compatible igra CLI. Update the global CLI or project core.',
      );
    }
    const coreRequire = createRequire(join(core.root, 'package.json'));
    const loader = coreRequire.resolve('tsx/esm');
    const forwardedArgs = [...args];
    for (const option of ['--root', '--config', '-c']) {
      const index = forwardedArgs.indexOf(option);
      if (index >= 0 && forwardedArgs[index + 1] && !forwardedArgs[index + 1].startsWith('-')) {
        forwardedArgs[index + 1] = resolve(forwardedArgs[index + 1]);
      }
      const inlineIndex = forwardedArgs.findIndex((arg) => arg.startsWith(`${option}=`));
      if (inlineIndex >= 0) {
        forwardedArgs[inlineIndex] =
          `${option}=${resolve(forwardedArgs[inlineIndex].slice(option.length + 1))}`;
      }
    }
    const child = spawn(
      process.execPath,
      ['--import', pathToFileURL(loader).href, join(core.root, entry), ...forwardedArgs],
      {
        cwd: project.root,
        stdio: 'inherit',
      },
    );
    child.on('error', (error) => {
      console.error(`Error launching project core: ${error.message}`);
      process.exitCode = 1;
    });
    child.on('exit', (code, signal) => {
      if (signal) {
        process.kill(process.pid, signal);
      } else {
        process.exitCode = code ?? 1;
      }
    });
  } catch (error) {
    console.error(`Error: ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  }
}
