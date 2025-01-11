#!/usr/bin/env ts-node

import fs from 'fs/promises';
import path from 'path';

async function updateVersion(sourcePath: string, targetPath: string) {
  try {
    // Define the paths to the package.json files
    const sourcePackagePath = path.resolve(process.cwd(), sourcePath);
    const targetPackagePath = path.resolve(process.cwd(), targetPath);

    // Read the source package.json file
    const sourcePackageData = await fs.readFile(sourcePackagePath, 'utf8');
    const sourcePackageJson = JSON.parse(sourcePackageData);

    // Read the target package.json file
    const targetPackageData = await fs.readFile(targetPackagePath, 'utf8');
    const targetPackageJson = JSON.parse(targetPackageData);

    // Update the version in the target package.json file
    targetPackageJson.version = sourcePackageJson.version;

    // Save the updated target package.json file
    await fs.writeFile(
      targetPackagePath,
      JSON.stringify(targetPackageJson, null, 2),
      'utf8',
    );
  } catch (error) {
    console.error('Error updating version:', error);
  }
}

const args = process.argv.slice(2);

if (args.length !== 2) {
  console.error('Usage: node exports.js <directory-path> <package-json-path>');
  process.exit(1);
}

// Get the paths from the command line arguments
const [sourcePath, targetPath] = args;

updateVersion(sourcePath, targetPath);
