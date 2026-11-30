# KentuckyMaps

An interactive map of Kentucky landmarks and trails built with Vue 3, Vite,
ArcGIS web components, and Calcite.

## Local development

Use a supported Node.js LTS release that satisfies the version range in
`package.json`.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Internet access is required for the Web
Map, its data services, and SDK runtime assets. Location tracking requires
browser permission and a secure context such as HTTPS or localhost.

In PowerShell, use `npm.cmd` in place of `npm` if the execution policy
blocks `npm.ps1`.

## Checks and production build

```sh
npm test
npm audit
npm run build
npm run preview
```

Vite writes the static site to `dist/`. Open the local preview URL to check
the production output. The build uses the site root and includes the custom
domain's `CNAME`, images and favicons.

Tests use mocked elevation and contact requests. When exercising the contact
form in a browser test, intercept the email endpoint before submitting valid
fields. The legacy source is available in Git at commit `d85a357`.
