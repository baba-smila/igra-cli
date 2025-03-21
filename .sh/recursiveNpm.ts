#!/usr/bin/env tsx

const path = require('path');
const shell = require('shelljs');
const fs = require('fs');
const execSync = require('child_process').execSync;

const exclude = ['packages'];

const X = '\x1b[0m';
const G = '\x1b[38;5;10m';
const R = '\x1b[38;5;1m';

function getPackageJsonLocations(dirname) {
  let results: any[] = [];

  function recurse(currentDir, root = false) {
    const files = fs.readdirSync(currentDir);

    if (files.includes('package.json') && !root) results.push(currentDir);

    files.forEach((file) => {
      const fullPath = path.join(currentDir, file);
      if (
        fs.statSync(fullPath).isDirectory() &&
        !exclude.includes(file) &&
        file !== 'node_modules'
      ) {
        recurse(fullPath);
      }
    });
  }

  recurse(dirname, true);

  return results;
}

function runNpmCommand(dir: string) {
  const relative = dir.replace(process.cwd(), '.');
  let exitCode = 0;
  let cmd = `npm ${process.argv.slice(2).join(' ')}`;
  let output: string = '';
  try {
    process.stdout.write(`${relative == '.' ? 'root' : relative}: ${cmd}...`);
    output = execSync(cmd, { cwd: dir });
    console.log(`${G} OK${X}`);
  } catch (err) {
    console.log(`${R} Error${X}`);
    exitCode = err.status;
  }

  return {
    dirname: dir,
    output,
    exitCode: exitCode,
  };
}

var exitCode = getPackageJsonLocations(process.cwd())
  .map(runNpmCommand)
  .reduce(function (code, result) {
    return result.exitCode > code ? result.exitCode : code;
  }, 0);

process.exit(exitCode);
