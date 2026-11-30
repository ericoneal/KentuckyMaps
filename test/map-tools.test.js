import assert from "node:assert/strict";
import { test } from "node:test";
import { effectScope, nextTick, shallowRef } from "vue";
import { useContactSubmission } from "../src/composables/useContactSubmission.js";
import { useElevation } from "../src/composables/useElevation.js";
import { imageryLayerId, useKentuckyOverlays } from "../src/composables/useKentuckyOverlays.js";

function withScope(t, setup) {
  const scope = effectScope();
  t.after(() => scope.stop());
  return { scope, state: scope.run(setup) };
}

const point = { x: 1, y: 2, spatialReference: { toJSON: () => ({ wkid: 3857 }) } };

test("elevation sends the legacy identify geometry and ignores an older response", async (t) => {
  const layer = { url: "https://example.test/ImageServer/", opacity: 1 };
  const requests = [];
  const { state } = withScope(t, () => useElevation(
    () => ({ findLayerById: () => layer }),
    (url, options) => new Promise((resolve) => requests.push({ url, ...options, resolve })),
  ));
  assert.equal(layer.opacity, 0);
  assert.equal(layer.listMode, "hide");
  const first = state.queryElevation(point);
  const second = state.queryElevation({ ...point, x: 3 });
  assert.equal(requests[0].signal.aborted, true);
  assert.equal(requests[1].url, "https://example.test/ImageServer/identify");
  assert.deepEqual(requests[1].query, {
    f: "json", geometryType: "esriGeometryPoint",
    geometry: JSON.stringify({ x: 3, y: 2, spatialReference: { wkid: 3857 } }),
    returnCatalogItems: false,
  });
  requests[1].resolve({ data: { value: "0.00" } });
  await second;
  requests[0].resolve({ data: { value: "999" } });
  await first;
  assert.equal(state.elevation.value, "0.00");
});

test("elevation clears on map change, handles missing data, and fades after 1.5 seconds", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const map = shallowRef({ findLayerById: () => ({ url: "https://example.test/ImageServer" }) });
  const { state, scope } = withScope(t, () => useElevation(() => map.value,
    async () => ({ data: { value: "NoData" } })));
  await state.queryElevation(point);
  assert.equal(state.elevation.value, null);
  t.mock.timers.tick(1499);
  assert.equal(state.elevationVisible.value, true);
  t.mock.timers.tick(1);
  assert.equal(state.elevationVisible.value, false);
  map.value = null;
  await state.queryElevation(point);
  assert.equal(state.elevationVisible.value, true);
  scope.stop();
  assert.equal(state.elevationVisible.value, false);
});

test("overlays initialize off, toggle independently, and clean up on map replacement", async (t) => {
  const imagery = { visible: true, opacity: 1 };
  const hillshade = { title: "Hillshade", visible: true };
  const map = shallowRef({
    findLayerById: (id) => id === imageryLayerId ? imagery : null,
    allLayers: [hillshade],
  });
  const { state } = withScope(t, () => useKentuckyOverlays(() => map.value));
  assert.deepEqual([imagery.visible, hillshade.visible, imagery.opacity], [false, false, 0.5]);
  state.toggleImagery();
  state.setOpacity(0.9);
  state.toggleHillshade();
  assert.deepEqual([imagery.visible, hillshade.visible, imagery.opacity], [true, true, 0.9]);
  state.toggleImagery();
  assert.deepEqual([imagery.visible, hillshade.visible, imagery.opacity], [false, true, 0.5]);
  map.value = null;
  await nextTick();
  state.toggleHillshade();
  assert.equal(hillshade.visible, false);
  assert.equal(state.hillshadeVisible.value, false);
});

test("contact preserves GET parameters, blocks duplicates, and permits retry after failure", async (t) => {
  const requests = [];
  const { state } = withScope(t, () => useContactSubmission(
    (url, options) => new Promise((resolve) => requests.push({ url, options, resolve })),
  ));
  const first = state.send("mock+test@example.com", "Test & retry");
  assert.equal(await state.send("mock+test@example.com", "Duplicate"), false);
  assert.equal(requests.length, 1);
  assert.equal(requests[0].url.origin, "https://eaoemail.appspot.com");
  assert.equal(requests[0].url.searchParams.get("FromEmail"), "mock+test@example.com");
  assert.equal(requests[0].url.searchParams.get("Message"), "Test & retry");
  assert.equal(requests[0].options.cache, "no-store");
  requests[0].resolve({ ok: false });
  assert.equal(await first, false);
  assert.equal(state.status.value, "error");
  const retry = state.send("mock+test@example.com", "Test & retry");
  requests[1].resolve({ ok: true });
  assert.equal(await retry, true);
  assert.equal(state.status.value, "success");
});

test("contact aborts on timeout or disposal and ignores late success", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const requests = [];
  const { scope, state } = withScope(t, () => useContactSubmission(
    (_, { signal }) => new Promise((resolve) => requests.push({ signal, resolve })),
  ));
  const first = state.send("mock@example.com", "Test");
  t.mock.timers.tick(15000);
  assert.equal(requests[0].signal.aborted, true);
  assert.equal(state.status.value, "unconfirmed");
  requests[0].resolve({ ok: true });
  assert.equal(await first, false);
  const second = state.send("mock@example.com", "Test again");
  scope.stop();
  assert.equal(requests[1].signal.aborted, true);
  requests[1].resolve({ ok: true });
  assert.equal(await second, false);
});
