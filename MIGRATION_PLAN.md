# KentuckyMaps Vue migration plan

## Baseline
Repository: ericoneal/KentuckyMaps. Production: https://kentuckymap.com/. The legacy app used ArcGIS JS 4.31 AMD, Bootstrap 4.6 and jQuery 3.6. The migration uses Vue 3, Vite, ArcGIS Maps SDK 5.2.9 and Calcite 5.2.1. Production Web Map: b2f63c76af8b45cc88905994e07a7b37. CNAME: kentuckymap.com.

## Phase 1 — scaffold
Status: implemented.

- Work on feature/vue-migration; preserve main and the existing deployment.
- Initialize Vue 3/Vite with JavaScript, compatible pinned ArcGIS core/map-components packages, Vue custom-element configuration and lockfile. Select a supported SDK release after checking official documentation.
- Use src/components and src/composables; avoid overengineering. Move static assets to public as appropriate. Preserve metadata, analytics and CNAME. Configure root base for the custom domain and document local development commands.

## Phase 2 — functional parity
Status: implemented for the active application. The incomplete rain-monitoring dialog had no active launcher or persistence and was removed with the legacy entry point in Phase 3.

- Load the existing Web Map using arcgis-map; retain initial extent constraint and layer-list exclusions.
- Port Home, Track, Layer List, Legend, Search, Expand and distance measurement (miles) to supported components. Preserve default search and custom sources: Waterfall (8907f637b54b4a059f39ac8eeb82975d), Arches (9acb544225b5461ebc33a79698872d23), Overlooks (85f90bdcdbb54b5098145ef406fbf7a9), RRG Trails (0b0074df55b444849d43e1e17f3e1426). Preserve name/FIRST_name fields, popup behavior and visibility changes; validate point and line navigation.
- Preserve Hillshade swipe, imagery toggle and opacity (layer 19746566705-layer-23), transparent DEM (19baad09b71-layer-24), elevation identify on map click and fading readout. Guard missing layers and stale responses.
- Port startup attribution and offline warning, contact dialog and existing email integration. Mock contact submission in tests; review GET-based endpoint and spam/privacy risks separately.
- Review incomplete rain-monitoring dialog and missing js/rainmonitor.js reference before removing dead code; do not introduce new rain-monitoring behavior without approval. Review duplicate imagery listener registration and unused legacy assets.
- Preserve responsive layout and accessibility; do not change map data or external service configuration.

## Phase 3 — code review and validation
- Removed the legacy entry point, unused scripts and styles. The comparison baseline remains in Git at `d85a357`.
- Added Node tests for overlays, elevation request races and fade timing, and mocked contact submission, retry and cancellation. Run `npm ci`, `npm test`, `npm audit` and `npm run build`.
- Production smoke coverage includes map load, all searches, popups, layer visibility, Home, simulated location, measurement, legend, hillshade swipe, imagery opacity, elevation and dialogs. Real-device browser memory and live email delivery remain unverified.
- Swipe loads on first use. The production build is about 18.10 MB on disk, with a 3.71 MB entry script (0.99 MB gzip). The SDK accounts for most of the bundle, and Vite still reports large chunks. Review startup cost on a physical mobile device before cutover.
- Application code uses supported web components. In SDK 5.2 the stable Layer List component still wraps Esri's legacy widget internally. Esri plans to replace that implementation in 6.0.
- The contact service still accepts sender addresses and messages in a GET URL. Service and proxy logs may capture these values. Server-side validation, rate limits and retention were outside the client review. Any endpoint redesign needs separate approval.
- Obtain user acceptance before cutover. Use the approved Phase 4 deployment and rollback process.

## Phase 4 — CI/CD and agent maintenance
Status: CI and manual Pages workflows prepared. Pages cutover and production deployment are pending approval.

- Add GitHub Actions PR validation and a Pages deployment workflow building dist with npm ci and npm run build; use least-privilege permissions and official Pages artifact/deploy actions. Do not enable production deployment until approved.
- Confirm existing Pages source, custom domain, HTTPS and rollback procedure with owner. Preserve CNAME and DNS. Switch Pages source to Actions only with explicit approval; merge only after validation.
- Verify live site after approved deployment. Roll back via a reviewed revert/redeployment or restore prior Pages source as appropriate.
- Connect Codex to the repository, verify environment setup and permissions, and use AGENTS.md for future feature requests. Require reviewed pull requests and passing checks before production deployment.

## Definition of done
Feature parity accepted, build and applicable tests pass, no unexplained regressions, custom domain preserved, documented development and rollback steps, approved automated deployment verified, and one subsequent agent-driven change demonstrated through a pull request.
