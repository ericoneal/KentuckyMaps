import assert from "node:assert/strict";
import { test } from "node:test";
import Multipoint from "@arcgis/core/geometry/Multipoint.js";
import { createElevationProfileSource } from "../src/composables/elevationProfileSource.js";

test("queries the Kentucky DEM in batches and preserves the order, units and missing values", async () => {
  const geometry = new Multipoint({
    points: Array.from({ length: 501 }, (_, index) => [-83.7 + index / 1000, 37.8]),
    spatialReference: { wkid: 4326 },
  });
  const controller = new AbortController();
  const calls = [];
  const requestSamples = async (url, options) => {
    calls.push({ url, ...options });
    return { data: { samples: calls.length === 1
      ? [{ locationId: 2, value: "0" }, { locationId: 0, value: "3937" }]
      : [{ locationId: 0, value: "-3937" }] } };
  };
  const source = createElevationProfileSource("https://example.test/ImageServer/", { requestSamples });

  const result = await source.queryElevation(geometry, { signal: controller.signal, noDataValue: -99999 });
  assert.equal(calls.length, 2);
  assert.equal(calls[0].url, "https://example.test/ImageServer/getSamples");
  assert.equal(calls[0].method, "post");
  assert.equal(calls[0].signal, controller.signal);
  assert.deepEqual(JSON.parse(calls[0].query.geometry), {
    points: geometry.points.slice(0, 500), spatialReference: { wkid: 4326 },
  });
  assert.equal(result.geometry.hasZ, true);
  assert.equal(result.geometry.spatialReference.wkid, 4326);
  assert.deepEqual([0, 1, 2, 500].map(index => result.geometry.points[index][2]), [1200, -99999, 0, -1200]);
});

test("cancellation prevents subsequent sampling batches", async () => {
  const geometry = new Multipoint({
    points: Array.from({ length: 501 }, (_, index) => [index, 0]),
    spatialReference: { wkid: 4326 },
  });
  const controller = new AbortController();
  let calls = 0;
  const requestSamples = async () => {
    calls++;
    controller.abort();
    return { data: { samples: [] } };
  };
  const source = createElevationProfileSource("https://example.test/ImageServer", { requestSamples });
  await assert.rejects(source.queryElevation(geometry, { signal: controller.signal }), { name: "AbortError" });
  assert.equal(calls, 1);
});

test("fills gaps from Esri without replacing Kentucky DEM samples", async () => {
  const geometry = new Multipoint({
    points: [[-83.67, 37.82], [-80, 39], [-83.66, 37.82]],
    spatialReference: { wkid: 4326 },
  });
  let fallbackPoints;
  const fallback = {
    async queryElevation(gaps, { noDataValue }) {
      fallbackPoints = gaps.points;
      return { geometry: { points: [[-80, 39, 250]] }, noDataValue };
    },
  };
  const source = createElevationProfileSource("https://example.test/ImageServer", {
    fallback,
    requestSamples: async () => ({ data: { samples: [
      { locationId: 0, value: "3937" }, { locationId: 2, value: "0" },
    ] } }),
  });
  const result = await source.queryElevation(geometry);
  assert.deepEqual(fallbackPoints, [[-80, 39]]);
  assert.deepEqual(result.geometry.points.map(([, , z]) => z), [1200, 250, 0]);
});

test("uses Esri when the Kentucky service fails but does not retry an aborted profile", async () => {
  const geometry = new Multipoint({ points: [[-83.67, 37.82]], spatialReference: { wkid: 4326 } });
  let fallbackCalls = 0;
  const source = createElevationProfileSource("https://example.test/ImageServer", {
    requestSamples: async () => { throw new Error("Kentucky service unavailable"); },
    fallback: {
      async queryElevation() {
        fallbackCalls++;
        return { geometry: { points: [[-83.67, 37.82, 300]] } };
      },
    },
  });
  assert.equal((await source.queryElevation(geometry)).geometry.points[0][2], 300);
  await assert.rejects(source.queryElevation(geometry, { signal: AbortSignal.abort() }), { name: "AbortError" });
  assert.equal(fallbackCalls, 1);
});
