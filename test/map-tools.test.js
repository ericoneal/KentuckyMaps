import assert from "node:assert/strict";
import { test } from "node:test";
import { effectScope, nextTick, shallowRef } from "vue";
import { useContactSubmission } from "../src/composables/useContactSubmission.js";
import { formatCoordinates } from "../src/composables/formatCoordinates.js";
import { imageryLayerId, useKentuckyOverlays } from "../src/composables/useKentuckyOverlays.js";

function withScope(t, setup) {
  const scope = effectScope();
  t.after(() => scope.stop());
  return { scope, state: scope.run(setup) };
}

test("formats map coordinates as latitude, longitude for copying", () => {
  assert.deepEqual(formatCoordinates({ latitude: 37.8234567, longitude: -83.6700012 }), {
    latitude: "37.823457", longitude: "-83.670001", text: "37.823457, -83.670001",
  });
  assert.equal(formatCoordinates({ latitude: 0, longitude: 0 }).text, "0.000000, 0.000000");
  assert.equal(formatCoordinates({ latitude: null, longitude: -83.67 }), null);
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
