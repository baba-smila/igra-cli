#!/usr/bin/env ts-node

import * as fs from 'fs';
import * as path from 'path';
import * as readline from 'readline';

const noExportFlag = '@no-export';
const extensions = ['.js', '.mjs', '.cjs'];

async function hasNoExportFlag(filePath: string) {
  const fileStream = fs.createReadStream(filePath);
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity,
  });

  let count = 0;
  for await (const line of rl) {
    if (line.includes(noExportFlag)) return true;
    if (++count === 3) return false;
  }

  return false;
}

// Function to recursively scan a directory and build the JSON exports object
async function addDirectory(
  dirPath: string,
  packageRoot: string,
  srcRoot: string,
  relativeSrcRoot: string,
  rootPackagePath: string = '',
  root = true,
) {
  const dirRelativePath = `./${path.relative(srcRoot, dirPath)}`;
  // console.dir({
  //   dirPath,
  //   packageRoot,
  //   srcRoot,
  //   relativeSrcRoot,
  //   srcName: srcPackagePath,
  // });
  // return;

  const result: { [key: string]: string } = {};

  if (root) addEntry(dirPath, true);

  for (const item of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const fullPath = path.join(dirPath, item.name);
    const isDir = item.isDirectory();

    const addDir = await addEntry(fullPath, isDir);

    if (isDir && addDir)
      Object.assign(
        result,
        await addDirectory(
          fullPath,
          packageRoot,
          srcRoot,
          relativeSrcRoot,
          rootPackagePath,
          false,
        ),
      );
  }

  return result;

  async function addEntry(fullPath: string, isDir: boolean) {
    const relativePath = path.relative(packageRoot, fullPath);
    const packagePath = relativePath.replace(relativeSrcRoot, '').slice(1);

    if (isDir) {
      // Directory

      // Lookup index file
      let indexPath: string = '';
      for (const ext of extensions) {
        const tryPath = `${fullPath}/index${ext}`;

        if (fs.existsSync(tryPath)) indexPath = tryPath;
      }
      const indexRelativePath =
        indexPath && path.relative(packageRoot, indexPath);

      // Check for no export flag - if index exists
      if (indexPath && (await hasNoExportFlag(indexPath))) return false;

      // Build paths
      if (!packagePath) {
        // Root of src folder

        // result[`.${rootPackagePath}/*`] = `./${relativeSrcRoot}/*`;

        if (indexRelativePath) {
          result[`.${rootPackagePath}`] = `./${indexRelativePath}`;
          // result[`.${srcPackagePath}/index.js`] = `./${indexRelativePath}`;
        }
      } else {
        // Any other directory
        // Create simple index - [dirname].js
        // createSimpleIndexFile(indexPath, indexRelativePath);

        // result[`.${rootPackagePath}/${packagePath}/*`] = `./${relativePath}/*`;

        if (indexRelativePath) {
          result[`.${rootPackagePath}/${packagePath}`] =
            `./${indexRelativePath}`;
          // result[`./${packagePath}/index.js`] = `./${indexRelativePath}`;
        }
      }
    } else if (
      extensions.some((ext) => ext == path.extname(fullPath)) &&
      path.basename(fullPath).split('.')[0] != 'index'
    ) {
      if (await hasNoExportFlag(fullPath)) return false;

      const ext = path.extname(fullPath);
      const extensionless = packagePath.split(ext)[0];
      result[`.${rootPackagePath}/${extensionless}`] = `./${relativePath}`;
      // result[`./${packagePath}`] = `./${relativePath}`;
    }

    return true;
  }

  function createSimpleIndexFile(indexPath: string, indexRelativePath: string) {
    const simpleIndexPath = indexPath
      .replace('/index', '')
      .replace('/src.js', '.js');
    const simpleIndexPackagePath = path
      .relative(packageRoot, simpleIndexPath)
      .replace(relativeSrcRoot, '')
      .slice(1);

    if (fs.existsSync(simpleIndexPath)) return;

    // const indexDir = path.basename(path.dirname(indexPath));
    // fs.writeFileSync(
    //   simpleIndexPath,
    //   `export * from './${indexDir}/index.js';`,
    // );

    result[`./${simpleIndexPackagePath}`] = `./${indexRelativePath}`;
  }
}

// Main function to update the package.json file
async function generatePackageExports(
  packageRoot: string,
  distDir: string,
  mainRoot: string,
  subRootsString: string,
) {
  packageRoot = path.resolve(packageRoot);

  if (!fs.existsSync(packageRoot))
    throw new Error('Package root folder does not exist');

  const distRoot = path.join(packageRoot, distDir);

  let srcRoot: string;
  if (mainRoot) {
    srcRoot = path.join(distRoot, `${mainRoot}/src`);

    if (!fs.existsSync(srcRoot)) srcRoot = path.join(distRoot, mainRoot);
    if (!fs.existsSync(srcRoot))
      throw new Error('Source root folder does not exist');
  } else srcRoot = distRoot;

  // Build exports object
  const relativeSrcRoot = srcRoot.replace(packageRoot, '').slice(1);
  let exportsObj = await addDirectory(
    srcRoot,
    packageRoot,
    srcRoot,
    relativeSrcRoot,
  );

  // Merge sub roots exports
  const subRoots = subRootsString?.split(',');
  if (subRoots) {
    for (let subRoot of subRoots) {
      let subRootSrc = path.join(distRoot, `${subRoot}/src`);

      if (!fs.existsSync(subRootSrc)) subRootSrc = path.join(distRoot, subRoot);
      if (!fs.existsSync(subRootSrc))
        throw new Error(`Sub source root ${subRoot} folder does not exist`);

      const subRootRelSrc = subRootSrc.replace(packageRoot, '').slice(1);
      const subExportsObj = await addDirectory(
        subRootSrc,
        packageRoot,
        subRootSrc,
        subRootRelSrc,
        `/${subRoot}`,
      );

      // return;

      // Add subroot exports to main exports object
      for (const [key, value] of Object.entries(subExportsObj)) {
        exportsObj[key] = value;
      }
    }
    // exportsObj[`./${subRoot}.js`] = exportsObj[`./${subRoot}`];
  }

  // Sort items: directories first, then files - by ABC
  exportsObj = Object.fromEntries(
    Object.entries(exportsObj).sort(([kA, vA], [kB, vB]) => {
      if (kA == '.' || kA == './index.js') return -1;
      if (kB == '.' || kB == './index.js') return 1;
      const aIsDir = vA.split('.')[0].endsWith('index');
      const bIsDir = vB.split('.')[0].endsWith('index');
      if (aIsDir && !bIsDir) return -1;
      if (!aIsDir && bIsDir) return 1;
      return kA.localeCompare(kB);
    }),
  );

  // Modify package.json
  const packageJsonPath = path.join(packageRoot, 'package.json');
  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));

  packageJson.exports = exportsObj;

  fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));
}

// Parse command line arguments
const args = process.argv.slice(2);

if (args.length < 2) {
  console.log(
    'Usage: generateExports.ts <packageRoot> <distDirName> <mainSrcName> <subSrcNames (seperated by commas)>',
  );
  process.exit(1);
}

const [packageRoot, distDir, mainRoot, subRootsString] = args;

(async () => {
  await generatePackageExports(packageRoot, distDir, mainRoot, subRootsString);
})();
