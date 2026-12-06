import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import process from 'node:process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import test from 'node:test';

const cliRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repo = resolve(cliRoot, '..');
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    encoding: 'utf8',
    timeout: 120_000,
    shell: process.platform === 'win32' && command === npm,
    ...options,
  });
  assert.equal(result.status, 0, `${result.error ?? ''}\n${result.stdout}\n${result.stderr}`);
  return result;
}

async function collect(directory, prefix = '') {
  const files = {};
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const key = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) Object.assign(files, await collect(join(directory, entry.name), key));
    else files[key] = await readFile(join(directory, entry.name), 'utf8');
  }
  return files;
}

test('packed CLI and initializer work outside the workspace with project-local core', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'igra-cli-test-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const output = run(npm, ['pack', '--json', '--pack-destination', root], { cwd: cliRoot });
  const tarball = join(root, JSON.parse(output.stdout)[0].filename);
  const globalPrefix = join(root, 'global');
  run(
    npm,
    [
      'install',
      '--global',
      '--prefix',
      globalPrefix,
      '--offline',
      '--ignore-scripts',
      '--no-audit',
      '--no-fund',
      tarball,
    ],
    { cwd: root },
  );
  const globalEntry = join(
    globalPrefix,
    ...(process.platform === 'win32' ? [] : ['lib']),
    'node_modules',
    '@igrajs',
    'cli',
    'bin',
    'igra.js',
  );
  assert.match(run(process.execPath, [globalEntry, '--version'], { cwd: root }).stdout, /^1\.0\.0-alpha\.0/);
  const wrapperPack = run(npm, ['pack', '--json', '--pack-destination', root], {
    cwd: join(repo, 'create-igra'),
  });
  const wrapperTarball = join(root, JSON.parse(wrapperPack.stdout)[0].filename);
  const host = join(root, 'host');
  await mkdir(host);
  await writeFile(join(host, 'package.json'), JSON.stringify({ private: true, type: 'module' }));
  run(
    npm,
    [
      'install',
      '--offline',
      '--ignore-scripts',
      '--no-audit',
      '--no-fund',
      tarball,
      wrapperTarball,
    ],
    {
      cwd: host,
    },
  );
  const cli = join(host, 'node_modules', '@igrajs', 'cli', 'bin', 'igra.js');
  const create = join(host, 'node_modules', '@igrajs', 'cli', 'bin', 'create.js');
  assert.match(run(process.execPath, [cli, '--version'], { cwd: root }).stdout, /^1\.0\.0-alpha\.0/);

  const files = await collect(join(repo, 'templates'), 'templates');
  const preload = join(root, 'fetch.mjs');
  await writeFile(
    preload,
    `
const files = ${JSON.stringify(files)};
if (process.env.IGRA_TEST_INCOMPATIBLE) {
  const path = 'templates/sketch/default/template.json';
  const metadata = JSON.parse(files[path]);
  metadata.coreVersion = '^2.0.0';
  files[path] = JSON.stringify(metadata);
}
globalThis.fetch = async (input) => {
  const url = new URL(String(input));
  if (url.hostname === 'registry.npmjs.org') {
    if (!url.pathname.endsWith('/next')) {
      throw new Error('Expected next dist-tag lookup, got ' + url);
    }
    return Response.json({version:'1.0.0-alpha.0'});
  }
  if (url.hostname === 'api.github.com') return Response.json({tree:Object.keys(files).map(path => ({path,type:'blob'}))});
  const path = decodeURIComponent(url.pathname.slice('/baba-smila/igra-templates/main/'.length));
  if (url.hostname !== 'raw.githubusercontent.com' || !(path in files)) throw new Error('Unexpected request: ' + url);
  return new Response(files[path]);
};
`,
  );
  const env = {
    ...process.env,
    NODE_OPTIONS: `--import ${JSON.stringify(pathToFileURL(preload).href)}`,
  };
  const created = run(
    process.execPath,
    [create, 'art', '--language', 'js', '--template', 'default', '--ide', 'none', '--no-install'],
    { cwd: root, env },
  );
  assert.match(created.stderr, /compatibility.*unknown/);
  const project = join(root, 'art');
  const manifest = JSON.parse(await readFile(join(project, 'package.json'), 'utf8'));
  assert.equal(manifest.dependencies['@igrajs/core'], '^1.0.0-alpha.0');
  assert.equal(manifest.devDependencies['@igrajs/cli'], 'next');
  assert.match(
    await readFile(join(project, 'src', 'sketches', 'main', 'main.js'), 'utf8'),
    /sketch\(/,
  );
  run(
    npm,
    [
      'create',
      '--offline',
      '--yes',
      'igra',
      '--',
      'npm-art',
      '--language',
      'js',
      '--template',
      'default',
      '--ide',
      'none',
      '--no-install',
    ],
    { cwd: host, env },
  );
  assert.ok(await readFile(join(host, 'npm-art', 'package.json'), 'utf8'));

  const fakeCore = join(root, 'fake-core');
  await mkdir(join(fakeCore, 'bin'), { recursive: true });
  await writeFile(
    join(fakeCore, 'package.json'),
    JSON.stringify({
      name: '@igrajs/core',
      version: '1.0.0-alpha.0',
      type: 'module',
      exports: './index.js',
      bin: { igra: './bin/run.js' },
      dependencies: { tsx: '^4.23.13' },
    }),
  );
  await writeFile(join(fakeCore, 'index.js'), 'export {};\n');
  await writeFile(
    join(fakeCore, 'bin', 'run.js'),
    'console.log(JSON.stringify({args: process.argv.slice(2), cwd: process.cwd()}));\n',
  );
  const corePack = run(npm, ['pack', '--json', '--pack-destination', root], { cwd: fakeCore });
  const coreTarball = join(root, JSON.parse(corePack.stdout)[0].filename);
  manifest.dependencies['@igrajs/core'] = `file:${coreTarball.replaceAll('\\', '/')}`;
  manifest.devDependencies['@igrajs/cli'] = `file:${tarball.replaceAll('\\', '/')}`;
  await writeFile(join(project, 'package.json'), JSON.stringify(manifest, null, 2));
  const nested = join(project, 'src', 'sketches');
  const launched = run(process.execPath, [globalEntry, 'dev', 'main', '--port', '1347'], {
    cwd: nested,
    env: { ...process.env, npm_config_offline: 'true', npm_config_ignore_scripts: 'true' },
  });
  assert.match(launched.stdout, /Installing project dependencies with npm/);
  const forwarded = JSON.parse(launched.stdout.trim().split('\n').at(-1));
  assert.deepEqual(forwarded.args, ['dev', 'main', '--port', '1347']);
  assert.equal(forwarded.cwd, project);
  const withRelativePaths = run(
    process.execPath,
    [cli, 'dev', '--root', '..', '--config=../../igra.config.js'],
    { cwd: nested },
  );
  const forwardedPaths = JSON.parse(withRelativePaths.stdout);
  assert.deepEqual(forwardedPaths.args, [
    'dev',
    '--root',
    resolve(nested, '..'),
    `--config=${resolve(nested, '../../igra.config.js')}`,
  ]);
  assert.equal(forwardedPaths.cwd, project);
  const sketch = run(
    process.execPath,
    [
      cli,
      'create',
      'sketch',
      'second',
      '--language',
      'ts',
      '--template',
      'default',
      '--no-install',
    ],
    {
      cwd: project,
      env: { ...env, IGRA_TEST_INCOMPATIBLE: '1' },
    },
  );
  assert.match(sketch.stderr, /supports @igrajs\/core \^2\.0\.0/);
  assert.match(
    await readFile(join(project, 'src', 'sketches', 'second', 'second.ts'), 'utf8'),
    /sketch\(/,
  );
  const installedCore = join(project, 'node_modules', '@igrajs', 'core', 'package.json');
  const installedManifest = JSON.parse(await readFile(installedCore, 'utf8'));
  installedManifest.version = '2.0.0';
  await writeFile(installedCore, JSON.stringify(installedManifest));
  const incompatible = spawnSync(process.execPath, [cli, 'build'], {
    cwd: project,
    encoding: 'utf8',
  });
  assert.equal(incompatible.status, 1);
  assert.match(incompatible.stderr, /not compatible.*Update the global CLI/);
  const notProject = spawnSync(process.execPath, [cli, 'dev'], { cwd: root, encoding: 'utf8' });
  assert.equal(notProject.status, 1);
  assert.match(notProject.stderr, /No IGRA project found/);
  for (const rootArgs of [['--root='], ['--root', '--port', '1347']]) {
    const invalidRoot = spawnSync(process.execPath, [cli, 'dev', ...rootArgs], {
      cwd: project,
      encoding: 'utf8',
    });
    assert.equal(invalidRoot.status, 1);
    assert.match(invalidRoot.stderr, /--root requires a path/);
  }
});
