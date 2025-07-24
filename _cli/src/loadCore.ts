import { PACKAGE } from '@igrajs/core/const.js';
import { ERRORS } from '@igrajs/core/execute/errors.js';
import { findClosest, ifExists } from '@igrajs/core/file.js';
import { addDirToNodePath } from '@igrajs/core/execute/module.js';
import { isIgraDev } from '@igrajs/core/execute/dev.js';
import { ParserOutput as CLIInput } from '@oclif/core/interfaces';
import path from 'path';
import CLICommands from '@igrajs/core/execute/cli.js';

export async function loadCore(output: CLIInput) {
  let projectRoot =
    (output.flags?.project && path.resolve(output.flags?.project)) ||
    process.cwd();
  const projectPackageJson = findClosest(projectRoot, 'package.json');
  projectRoot = projectPackageJson && path.dirname(projectPackageJson[0]);
  if (!projectRoot) throw new Error(ERRORS.NOT_IGRA_PROJECT);

  const isDev = await isIgraDev(projectRoot);
  if (isDev) {
    console.log('\n\x1b[4mIGRA DEVELOPMENT ENVIRONMENT\x1b[0m\n');
  }

  if (!isDev || output?.flags?.build) {
    const projectModules =
      projectRoot && ifExists(path.resolve(projectRoot, 'node_modules'));

    if (!projectModules) throw new Error(ERRORS.NODE_MODULES_NOT_FOUND);

    addDirToNodePath(projectModules);

    try {
      let load = await import(`${PACKAGE.name}/execute/cli`);

      return load.default;
    } catch (error) {
      throw new Error(ERRORS.IGRA_NOT_FOUND, { cause: error });
    }
  } else {
    try {
      return CLICommands;
    } catch (error) {
      throw new Error(ERRORS.IGRA_NOT_FOUND, { cause: error });
    }
  }
}
