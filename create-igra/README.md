# create-igra

Create an IGRAjs project without globally installing the CLI:

```bash
npm create igra@latest
npm create igra@latest my-art -- --language ts --template audio --install
npm create igra@latest my-art -- --language js --template default --no-install
```

`npm create igra` is also supported; `@latest` explicitly selects the latest
initializer. Flags after `--` are forwarded to IGRA. Without a project name,
the initializer prompts in an interactive terminal.

The initializer reuses `@igrajs/core`'s project generator, including empty
destination directories, language selection, and the `default`, `audio`,
`body`, and `audio-body` sketch templates. Templates are fetched from GitHub.
For adding sketches to an existing project, run `npx igra create sketch my-sketch`.

## Publishing

Publish a matching version of `@igrajs/core` with the `./create` export first,
then publish this package with `npm publish` from this directory. Keep the
dependency version aligned with that core release. This package is only an
npm initializer adapter, not another framework runtime package.
