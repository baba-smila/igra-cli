# create-igra

Create an IGRAjs project without globally installing the CLI:

```bash
npm create igra@latest
npm create igra@latest my-art -- --language ts --template audio --install
npm create igra@latest my-art -- --language js --template default --no-install
npm create igra@latest my-art -- --ide vscode
```

`npm create igra` is also supported; `@latest` explicitly selects the latest
initializer. Flags after `--` are forwarded to IGRA. Without a project name,
the initializer prompts in an interactive terminal.

Project creation adds `AGENTS.md` with IGRA-specific guidance. `--ide` accepts
`vscode`, `cursor`, `windsurf`, `jetbrains`, or `none`. When omitted, the
initializer uses a recognizable integrated terminal, otherwise asks in an
interactive terminal. In non-interactive runs without a detectable IDE, it
adds no editor-specific files. The VS Code, Cursor, and Windsurf options share
VS Code-style launch configurations; JetBrains uses npm run configurations.

The initializer reuses `@igrajs/core`'s project generator, including empty
destination directories, language selection, and the `default`, `audio`,
`body`, and `audio-body` sketch templates. Templates are fetched from GitHub.
For adding sketches to an existing project, run `npx igra create sketch my-sketch`.

## Publishing

Publish a matching version of `@igrajs/core` with the `./create` export first,
then publish this package with `npm publish` from this directory. Keep the
dependency version aligned with that core release. This package is only an
npm initializer adapter, not another framework runtime package.

The project scaffold and IDE templates must also be published to the configured
GitHub template source before the released initializer can retrieve them.
