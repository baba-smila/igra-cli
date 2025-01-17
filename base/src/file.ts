import fs from 'fs/promises';
import { existsSync, readdirSync } from 'fs';
import path from 'path';
import { matchInArray } from '@igrajs/base/regex.js';

export async function deleteFile(...paths: string[]) {
  const file = path.join(...paths);

  if (!existsSync(file)) return;

  await fs.unlink(file);
}

export async function createDir(...paths: string[]) {
  const dir = path.join(...paths);

  if (!existsSync(dir)) await fs.mkdir(dir, { recursive: true });
}

export async function* readDirs(...paths: string[]) {
  const dir = path.join(...paths);
  await createDir(dir);
  const entries = await fs.readdir(dir);

  for (const entry of entries) {
    const entryPath = path.join(dir, entry);
    const stats = await fs.stat(entryPath);

    if (stats.isDirectory()) yield entry;
  }
}

export function searchFilesSync(pattern: string, ...paths: string[]) {
  const dir = path.join(...paths);

  if (!existsSync(dir)) return [];

  const files = readdirSync(dir, { recursive: true }) as string[];

  return files.filter(matchInArray(pattern, 'exact'));
}

export function searchClosestFile(pattern: string, n = 1, maxDepth = 3) {
  let dir = '.';
  const regex = pattern.toWildcardRegExp('exact');

  let match: string;
  do {
    match = readdirSync(dir, { recursive: true }).find((file) =>
      regex.test(file as string),
    ) as string;
  } while (!match && (dir = path.join(dir, '..')) && --maxDepth && n-- < 1);

  return match;
}

export function findClosest(
  startPath: string,
  findWhat: string,
): string | null {
  let currentPath = startPath;

  while (currentPath !== path.parse(currentPath).root) {
    const nodeModulesPath = path.join(currentPath, findWhat);

    if (existsSync(nodeModulesPath)) return nodeModulesPath;

    currentPath = path.dirname(currentPath);
  }

  return null;
}

export function findInDir(dir: string, name: string, mode?: 'start' | 'end');
export function findInDir(dir: string, names: string[], mode?: 'start' | 'end');
export function findInDir(
  dir: string,
  names: string | string[],
  mode?: 'start' | 'end',
) {
  let result: string;
  if (typeof names == 'string') {
    // One name
    return readdirSync(dir).find((name) =>
      mode // If mode provided
        ? mode == 'start'
          ? name.startsWith(names) // if mode is starts
          : name.endsWith(names) // if mode is ends
        : name,
    );
  } else {
    // Multiple names
    result = readdirSync(dir).find((name) =>
      mode // If mode provided
        ? mode == 'start'
          ? names.some((n) => name.startsWith(n)) // if mode is starts
          : names.some((n) => name.endsWith(n)) // if mode is ends
        : names.some((n) => name == n),
    );
  }

  return result && path.join(dir, result);
}

export function ifExists(path: string) {
  return existsSync(path) ? path : null;
}
