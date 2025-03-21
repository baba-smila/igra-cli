import { PACKAGE } from '@core/const.js';
import { ERRORS } from '@core/execute/errors.js';
import { findClosest, ifExists, metaDirFile } from '@core/file.js';
import { addDirToNodePath } from '@core/execute/module.js';
import { isIgraDev } from '@core/execute/dev.js';
import { ParserOutput as CLIInput } from '@oclif/core/interfaces';
import path from 'path';
import CLICommands from '@core/execute/cli.js';

const { __filename } = metaDirFile(import.meta.url);

export async function loadCore(output: CLIInput) {
  let projectRoot =
    (output.flags?.project && path.resolve(output.flags?.project)) ||
    process.cwd();
  const projectPackageJson = findClosest(projectRoot, 'package.json');
  projectRoot = projectPackageJson && path.dirname(projectPackageJson[0]);
  if (!projectRoot) throw new Error(ERRORS.NOT_IGRA_PROJECT);

  const isDev = await isIgraDev(projectRoot);
  if (isDev) {
    if (output?.flags?.prod)
      console.log('\n\x1b[4mIGRA FORCED BUILD MODE\x1b[0m');
    else console.log('\n\x1b[4mIGFRA DEVELOPMENT ENVIRONMENT\x1b[0m\n');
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
      // CONSIDER: Installed Igra CLI working in the development environment
      return CLICommands;
    } catch (error) {
      throw new Error(ERRORS.IGRA_NOT_FOUND, { cause: error });
    }
  }
}
