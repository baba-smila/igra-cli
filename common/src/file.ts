import fs from 'fs/promises';
import { existsSync, readdirSync } from 'fs';
import path from 'path';
import { matchInArray } from '@sacredjs/common/regex';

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
