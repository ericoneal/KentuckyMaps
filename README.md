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

## Development workflow

1. Switch to `main`, pull with `git pull --ff-only`, and create a feature branch.
2. Implement the requested changes, then run `npm test` and `npm run build`.
3. Commit and push the feature branch. Open a pull request targeting `main`.
4. Wait for CI to pass and obtain explicit user approval before merging.

## Production deployment

CI validates every pull request targeting `main`. Merging triggers a production
deployment from `main`. Both workflows use Node.js 26 LTS. The deployment
workflow installs dependencies, runs the tests, builds the app, and verifies
the Pages domain, Vite root base, and `dist/CNAME` before publishing `dist/`.
Any approval configured on the `github-pages` environment still applies.

For an approved manual redeployment, open **Actions**, select **Deploy to GitHub
Pages**, and run it from `main`. After deployment, verify HTTPS, map startup,
assets, and representative tools at https://kentuckymap.com/ and record the run
and deployed commit.

### Rollback

Revert the faulty changes through a reviewed pull request to `main` and keep
the deployment workflow available. Once CI passes and the user approves the
rollback, merge the revert. The resulting deployment publishes the restored
build automatically. Verify the custom-domain site after the run succeeds.
