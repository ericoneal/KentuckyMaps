# KentuckyMaps Vue migration plan

## Baseline
Repository: ericoneal/KentuckyMaps. Production: https://kentuckymap.com/. Current source: index.html, js/map.js, css/style.css; ArcGIS JS 4.31 AMD, Bootstrap 4.6, jQuery 3.6. Production Web Map: b2f63c76af8b45cc88905994e07a7b37. CNAME: kentuckymap.com. Source inspection is complete; live browser parity and Pages settings remain unverified.

## Phase 1 — scaffold
- Work on feature/vue-migration; preserve main and the existing deployment.
- Initialize Vue 3/Vite with JavaScript, compatible pinned ArcGIS core/map-components packages, Vue custom-element configuration and lockfile. Select a supported SDK release after checking official documentation.
- Use src/components and src/composables; avoid overengineering. Move static assets to public as appropriate. Preserve metadata, analytics and CNAME. Configure root base for the custom domain and document local development commands.

## Phase 2 — functional parity
- Load the existing Web Map using arcgis-map; retain initial extent constraint and layer-list exclusions.
- Port Home, Track, Layer List, Legend, Search, Expand and distance measurement (miles) to supported components. Preserve default search and custom sources: Waterfall (8907f637b54b4a059f39ac8eeb82975d), Arches (9acb544225b5461ebc33a79698872d23), Overlooks (85f90bdcdbb54b5098145ef406fbf7a9), RRG Trails (0b0074df55b444849d43e1e17f3e1426). Preserve name/FIRST_name fields, popup behavior and visibility changes; validate point and line navigation.
- Preserve Hillshade swipe, imagery toggle and opacity (layer 19746566705-layer-23), transparent DEM (19baad09b71-layer-24), elevation identify on map click and fading readout. Guard missing layers and stale responses.
- Port startup attribution and offline warning, contact dialog and existing email integration. Mock contact submission in tests; review GET-based endpoint and spam/privacy risks separately.
- Review incomplete rain-monitoring dialog and missing js/rainmonitor.js reference before removing dead code; do not introduce new rain-monitoring behavior without approval. Review duplicate imagery listener registration and unused legacy assets.
- Preserve responsive layout and accessibility; do not change map data or external service configuration.

## Phase 3 — validation
- Add automated tests for custom logic and browser smoke checks where feasible. Run clean dependency install, production build, lint/tests if configured.
- Compare original and migrated apps on desktop/mobile: map load, all searches, popups, layer toggles, home/location (permission-dependent), measurement, legend, hillshade swipe, imagery slider, elevation and dialogs. Check console/network errors and static asset paths.
- Test contact with mocks only unless explicitly authorized. Document external-service and browser limitations. Review the diff and obtain user acceptance before cutover.

## Phase 4 — CI/CD and agent maintenance
- Add GitHub Actions PR validation and a Pages deployment workflow building dist with npm ci and npm run build; use least-privilege permissions and official Pages artifact/deploy actions. Do not enable production deployment until approved.
- Confirm existing Pages source, custom domain, HTTPS and rollback procedure with owner. Preserve CNAME and DNS. Switch Pages source to Actions only with explicit approval; merge only after validation.
- Verify live site after approved deployment. Roll back via a reviewed revert/redeployment or restore prior Pages source as appropriate.
- Connect Codex to the repository, verify environment setup and permissions, and use AGENTS.md for future feature requests. Require reviewed pull requests and passing checks before production deployment.

## Definition of done
Feature parity accepted, build and applicable tests pass, no unexplained regressions, custom domain preserved, documented development and rollback steps, approved automated deployment verified, and one subsequent agent-driven change demonstrated through a pull request.
