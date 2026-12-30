# Tiba Tiba Notch website

The bilingual website for [Tiba Tiba Notch](https://github.com/tibatibangoding/notch).

```sh
bun install
bun run dev
bun run check
bun run build
```

The default route `/` is Indonesian; `/en/` is English. Production uses the `/notch` base path.

To deploy, set **Repository Settings → Pages → Source** to **GitHub Actions**. Pushes to `main` build and deploy the site; pull requests run checks and build only.
