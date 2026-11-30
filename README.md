Maps I use for doing stuff in Kentucky

## Local development

Use a supported Node.js LTS release that satisfies the version range in
`package.json`.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The map loads the production Web Map
and its layers over the internet.

```sh
npm run build
npm run preview
```

Vite writes the production build to `dist/`. In PowerShell, use `npm.cmd`
in place of `npm` if the execution policy blocks `npm.ps1`.

The original HTML, JavaScript and CSS are available in `legacy.html`, `js/`
and `css/` for migration reference. The Vite development server can serve
`/legacy.html` for comparison. Phase 1 includes the full-window Web Map.
The original mapping tools and dialogs are covered by Phase 2.
