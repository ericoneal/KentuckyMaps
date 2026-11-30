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

## Production deployment

CI runs on pull requests targeting `main` or `feature/vue-migration` and on
pushes to `feature/vue-migration`. Both workflows use Node.js 26 LTS.

1. Before the approved cutover, record the current Pages publishing source
   (including the branch and folder if applicable), its last known-good
   revision, the custom domain, and HTTPS status.
2. After review and approval, make the migration available on `main` through
   a pull request. Coordinate that change with the Pages source switch if
   Pages currently publishes from `main`.
3. With explicit cutover approval, select **GitHub Actions** under
   **Settings → Pages → Build and deployment → Source**. Confirm
   `kentuckymap.com` remains the custom domain and HTTPS is enforced.
   Preserve the existing DNS records. Restrict the `github-pages`
   environment to `main` and configure required reviewers if available.
4. In **Actions → Deploy to GitHub Pages**, choose **Run workflow** and select
   `main`. The workflow verifies the Pages domain, Vite root base and
   `dist/CNAME` before uploading the build. Actions-based Pages uses the
   repository's configured custom domain.
5. After the run succeeds, open https://kentuckymap.com/ and verify HTTPS,
   map startup, assets, and representative tools. Record the deployed commit
   and the workflow run as a rollback reference.

### Rollback

- For an Actions deployment, revert the faulty app changes through a reviewed
  pull request to `main`, keeping the deployment workflow available. Once
  CI passes and the rollback is approved, run the deployment workflow on
  `main` again and verify the custom-domain site.
- If the first cutover needs to be reversed, restore the last known-good
  legacy revision to the original publishing branch and folder through a
  reviewed change if that source changed. With approval, restore the original
  Pages source and verify that the site is live over HTTPS at
  `kentuckymap.com`. Preserve the existing DNS records.
