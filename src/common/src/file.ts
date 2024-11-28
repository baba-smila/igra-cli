import fs from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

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
