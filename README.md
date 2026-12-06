# @igrajs/cli

The IGRA command creates projects and sketches and launches the version of
the IGRA tooling installed in the current project.

```bash
npm install -g @igrajs/cli@next
igra create project my-art
cd my-art
igra dev
igra create sketch another-sketch
igra build
```

Alternatively, create a project without a global install:

```bash
npm create igra@next my-art
```

Project creation fetches the latest templates from GitHub and selects the
`next`-tagged `@igrajs/core` prerelease. Dependencies are installed by default;
use `--no-install` to skip installation. Supported creation options include
`--language js|ts`, `--template <id>`, and
`--ide vscode|cursor|windsurf|jetbrains|none`. Node.js 20.19+ in the 20.x
series, or 22.12 and later, is required.

The launcher finds the nearest project declaring `@igrajs/core`, installs
missing dependencies, and runs its core's CLI. Installation uses the project's
`packageManager` or lockfile, falling back to npm. Conflicting package-manager
metadata is rejected. Existing lockfiles may be updated.
This launcher accepts core versions `>=1.0.0-alpha.0 <2.0.0`; unsupported versions
fail explicitly rather than falling back to another core.

pnpm 12 may require explicit approval of native dependency build scripts. If
installation stops with `ERR_PNPM_IGNORED_BUILDS`, run `pnpm approve-builds`
in the project, review the requested scripts, and retry the command.

Templates may declare a `coreVersion` semver range in `template.json`.
Incompatible or missing metadata produces a warning; generation continues.
The GitHub template source and npm packages must be published before these
commands can work for external users.

Project scripts explicitly invoke the local CLI entry point to avoid ambiguity
while core also still publishes an `igra` binary.
