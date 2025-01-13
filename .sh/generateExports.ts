#!/usr/bin/env ts-node

import * as fs from 'fs';
import * as path from 'path';
import * as readline from 'readline';

const includeFilesInDirs = ['./', './common'];
const noExportFlag = '@no-export';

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
  root = true,
) {
  const dirRelativePath = `./${path.relative(srcRoot, dirPath)}`;

  const result: { [key: string]: string } = {};

  if (root) addEntry(dirPath, true);

  for (const item of fs.readdirSync(dirPath)) {
    const fullPath = path.join(dirPath, item);
    const isDir = fs.statSync(fullPath).isDirectory();

    await addEntry(fullPath, isDir);

    if (isDir)
      Object.assign(
        result,
        await addDirectory(
          fullPath,
          packageRoot,
          srcRoot,
          relativeSrcRoot,
          false,
        ),
      );
  }

  return result;

  async function addEntry(fullPath: string, isDir: boolean) {
    const relativePath = path.relative(packageRoot, fullPath);
    const packagePath = relativePath.replace(relativeSrcRoot, '').slice(1);

    if (isDir) {
      const indexFile = `./${relativePath}/index.js`;

      if (!fs.existsSync(indexFile)) return;
      if (await hasNoExportFlag(indexFile)) return;

      result[packagePath ? `./${packagePath}` : '.'] = indexFile;
    } else if (
      includeFilesInDirs.includes(dirRelativePath) &&
      path.extname(fullPath) == '.js' &&
      path.basename(fullPath) != 'index.js'
    ) {
      if (await hasNoExportFlag(fullPath)) return;

      const extensionless = path.basename(
        packagePath,
        path.extname(packagePath),
      );
      result[`./${extensionless}`] = `./${relativePath}`;
    } else return;

    // console.dir({
    //   fullPath,
    //   relativePath,
    //   packagePath,
    // });
  }
}

// Main function to update the package.json file
async function updatePackageExports(packageRoot: string, srcRoot: string) {
  srcRoot = path.join(process.cwd(), srcRoot);
  packageRoot = path.join(process.cwd(), packageRoot);

  // Build exports object
  const relativeSrcRoot = srcRoot.replace(packageRoot, '').slice(1);
  let exportsObject = await addDirectory(
    srcRoot,
    packageRoot,
    srcRoot,
    relativeSrcRoot,
  );

  // Sort items: directories first, then files
  exportsObject = Object.fromEntries(
    Object.entries(exportsObject).sort(([kA, vA], [kB, vB]) => {
      if (kA == '.') return -1;
      if (kB == '.') return 1;
      const aIsDir = vA.endsWith('index.js');
      const bIsDir = vB.endsWith('index.js');
      if (aIsDir && !bIsDir) return -1;
      if (!aIsDir && bIsDir) return 1;
      return kA.localeCompare(kB);
    }),
  );

  // Modify package.json
  const packageJsonPath = path.join(packageRoot, 'package.json');
  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));

  packageJson.exports = exportsObject;

  fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));
}

// Parse command line arguments
const args = process.argv.slice(2);

if (args.length !== 2) {
  console.error('Usage: node exports.js <directory-path> <package-json-path>');
  process.exit(1);
}

const [packageRoot, srcRoot] = args;

(async () => {
  await updatePackageExports(packageRoot, srcRoot);
})();
