# Documentation project

This is a standalone VitePress project. Run these commands from this directory:

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm build
pnpm preview
```

The site source is in this directory, configuration is in `.vitepress/config.ts`,
and the production build is written to `.vitepress/dist/`.
The project currently uses a pinned VitePress 2 alpha; check compatibility when
upgrading it. The site assumes deployment at the domain root.
