import { spawnSync } from 'node:child_process';
import { readFile, access } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, parse, resolve } from 'node:path';

export interface Project {
  root: string;
  manifest: Record<string, unknown>;
}

async function exists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return false;
    throw error;
  }
}

export async function findProject(start: string): Promise<Project> {
  let root = resolve(start);
  while (true) {
    const manifestPath = join(root, 'package.json');
    if (await exists(manifestPath)) {
      const manifest: unknown = JSON.parse(await readFile(manifestPath, 'utf8'));
      if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
        throw new Error(`Invalid package.json at "${manifestPath}".`);
      }
      const record = manifest as Record<string, unknown>;
      for (const field of ['dependencies', 'devDependencies', 'peerDependencies']) {
        const dependencies = record[field];
        if (dependencies && typeof dependencies === 'object' && '@igrajs/core' in dependencies) {
          return { root, manifest: record };
        }
      }
    }
    const parent = dirname(root);
    if (parent === root || root === parse(root).root) break;
    root = parent;
  }
  throw new Error(`No IGRA project found from "${start}". Create one with "igra create project".`);
}

export async function installDependencies(project: Project): Promise<void> {
  const declared = project.manifest.packageManager;
  if (declared !== undefined && typeof declared !== 'string') {
    throw new Error('Invalid packageManager in package.json.');
  }
  const declaredManager = typeof declared === 'string' ? declared.split('@')[0] : undefined;
  const locks = (
    await Promise.all(
      [
        ['npm', 'package-lock.json'],
        ['npm', 'npm-shrinkwrap.json'],
        ['pnpm', 'pnpm-lock.yaml'],
        ['yarn', 'yarn.lock'],
      ].map(async ([manager, file]) => ((await exists(join(project.root, file))) ? manager : '')),
    )
  ).filter(Boolean);
  const managers = [...new Set(locks)];
  if (
    managers.length > 1 ||
    (declaredManager && managers.some((name) => name !== declaredManager))
  ) {
    throw new Error(
      'Conflicting package manager declaration and lockfiles; resolve them before installing.',
    );
  }
  const manager = declaredManager ?? managers[0] ?? 'npm';
  if (!['npm', 'pnpm', 'yarn'].includes(manager)) {
    throw new Error(`Unsupported package manager "${manager}".`);
  }
  console.log(`Installing project dependencies with ${manager}...`);
  const result = spawnSync(process.platform === 'win32' ? `${manager}.cmd` : manager, ['install'], {
    cwd: project.root,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (result.error) throw new Error(`Could not run ${manager} install.`, { cause: result.error });
  if (result.status !== 0) throw new Error(`${manager} install failed (exit ${result.status}).`);
}

export async function resolveCore(
  project: Project,
): Promise<{ root: string; manifest: Record<string, unknown> }> {
  const require = createRequire(join(project.root, 'package.json'));
  let entry: string;
  try {
    entry = require.resolve('@igrajs/core');
  } catch (error) {
    if (!(error instanceof Error && 'code' in error && error.code === 'MODULE_NOT_FOUND'))
      throw error;
    await installDependencies(project);
    try {
      entry = require.resolve('@igrajs/core');
    } catch (cause) {
      throw new Error(
        'Project dependencies were installed, but @igrajs/core still cannot be resolved.',
        { cause },
      );
    }
  }
  let root = dirname(entry);
  while (true) {
    const path = join(root, 'package.json');
    if (await exists(path)) {
      const manifest = JSON.parse(await readFile(path, 'utf8')) as Record<string, unknown>;
      if (manifest.name === '@igrajs/core') return { root, manifest };
    }
    const parent = dirname(root);
    if (parent === root) throw new Error(`Cannot find the @igrajs/core package for "${entry}".`);
    root = parent;
  }
}
