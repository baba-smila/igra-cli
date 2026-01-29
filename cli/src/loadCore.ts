import { PACKAGE } from '@igrajs/core/const.js';
import { STRINGS } from '@igrajs/core/execute/strings.js';
import { findClosest, ifExists } from '@igrajs/core/file.js';
import { addDirToNodePath } from '@igrajs/core/execute/module.js';
import { isIgraDev } from '@igrajs/core/execute/dev.js';
import path from 'path';
import CLICommands, { CLIInput } from '@igrajs/core/execute/cli.js';
import chalk from 'chalk';

export async function loadCore(output: CLIInput) {
  let projectRoot =
    (output.flags?.project && path.resolve(output.flags?.project)) ||
    process.cwd();
  const projectPackageJson = findClosest(projectRoot, 'package.json');
  projectRoot = projectPackageJson && path.dirname(projectPackageJson[0]);
  if (!projectRoot) throw new Error(STRINGS.NOT_A_PROJECT);

  const isDev = await isIgraDev(projectRoot);
  if (isDev) {
    console.log(chalk.underline('\nIGRA DEVELOPMENT ENVIRONMENT\n'));
  }

  if (!isDev || output?.flags?.noDev) {
    const projectModules =
      projectRoot && ifExists(path.resolve(projectRoot, 'node_modules'));

    if (!projectModules) throw new Error(STRINGS.NODE_MODULES_NOT_FOUND);

    addDirToNodePath(projectModules);

    try {
      let load = await import(`${PACKAGE.name}/execute/cli`);

      return load.default;
    } catch (error) {
      throw new Error(STRINGS.CORE_NOT_FOUND, { cause: error });
    }
  } else {
    try {
      return CLICommands;
    } catch (error) {
      throw new Error(STRINGS.CORE_NOT_FOUND, { cause: error });
    }
  }
}
