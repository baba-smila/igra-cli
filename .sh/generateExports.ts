#!/usr/bin/env ts-node

import * as fs from 'fs';
import * as path from 'path';

// Support for multiple patterns - eventually unnecessary, but kept it anyway
// const keyPatterns = (path: string) => [`${path}` /*, `${path}/*`*/];
// const valuePatterns = (path: string) => [
//   `./${path}/index.js`,
//   // [`./${path}/*.js`, `./${path}/*/index.js`],
// ];

const includeFilesInDirs = ['', '/common'];

// Function to recursively scan a directory and build the JSON exports object
function scanDirectory(
  dirPath: string,
  packageRoot: string,
  pathRootToSrc: string,
): Record<string, any> {
  const dirName = dirPath.replace(path.join(packageRoot, pathRootToSrc), '');

  const result: Record<string, any> = {};

  setDirEntries(dirPath, packageRoot, pathRootToSrc, result);

  for (const item of fs.readdirSync(dirPath)) {
    const fullPath = path.join(dirPath, item);
    const stat = fs.statSync(fullPath);

    if (item == '..') continue;

    if (stat.isDirectory()) {
      setDirEntries(dirPath, fullPath, packageRoot, result);

      Object.assign(
        result,
        scanDirectory(fullPath, packageRoot, pathRootToSrc),
      );
    } else if (includeFilesInDirs.includes(dirName)) {
      // TODO: Add files support
    }
  }

  return result;
}

function setDirEntries(
  fullPath: string,
  basePath: string,
  removePath: string,
  result: Record<string, any>,
) {
  const relativePath = path.relative(basePath, fullPath);

  if (relativePath == '..') return;

  const packagePath = relativePath.replace(removePath, '');

  if (!fs.existsSync(relativePath)) return;

  result[!packagePath ? '.' : `.${packagePath}`] = `./${relativePath}/index.js`;

  // Support for multiple patterns - eventually unnecessary, but kept it anyway
  // const keys = keyPatterns(!packagePath ? '.' : `.${packagePath}`);
  // const values = valuePatterns(relativePath);
  // keys.forEach((k, i) => (result[k] = values[i]));
}

// Main function to update the package.json file
function updatePackageExports(packageRoot: string, srcRoot: string) {
  srcRoot = path.join(process.cwd(), srcRoot);
  packageRoot = path.join(process.cwd(), packageRoot);

  // Build exports object
  const pathRootToSrc = srcRoot.replace(packageRoot, '').slice(1);
  console.log(pathRootToSrc);
  const exportsObject = scanDirectory(srcRoot, packageRoot, pathRootToSrc);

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

updatePackageExports(packageRoot, srcRoot);
