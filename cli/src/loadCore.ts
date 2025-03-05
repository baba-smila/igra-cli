import { PACKAGE } from '@core/const.js';
import { ERRORS } from '@core/internal/execution/errors.js';
import { findClosest, ifExists, metaDirFile } from '@core/file.js';
import { addDirToNodePath } from '@core/internal/execution/module.js';
import { isIgraDev } from '@core/internal/execution/dev.js';
import { ParserOutput } from '@oclif/core/interfaces';
import path from 'path';
import CLICommands from '@core/internal/execution/cli.js';

const { __filename } = metaDirFile(import.meta.url);

export async function loadCore(output: ParserOutput) {
  const userPackageJson = findClosest(process.cwd(), 'package.json');
  const projectRoot = userPackageJson && path.dirname(userPackageJson[0]);
  if (!projectRoot) throw new Error(ERRORS.NOT_IGRA_PROJECT);

  const isDev = isIgraDev(projectRoot);
  if (isDev) {
    if (output?.flags?.prod)
      console.log('\n\x1b[4mIGRA FORCED BUILD MODE\x1b[0m');
    else console.log('\n\x1b[4mIGRA DEVELOPMENT ENVIRONMENT\x1b[0m\n');
  }

  if (!isDev || output?.flags?.build) {
    const projectModules =
      projectRoot && ifExists(path.resolve(projectRoot, 'node_modules'));

    if (!projectModules) throw new Error(ERRORS.NODE_MODULES_NOT_FOUND);

    addDirToNodePath(projectModules);

    try {
      let load = await import(`${PACKAGE.name}/internal/execution/cli`);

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
