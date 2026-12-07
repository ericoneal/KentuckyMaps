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
  const source = createElevationProfileSource("https://example.test/ImageServer/", async (url, options) => {
    calls.push({ url, ...options });
    return { data: { samples: calls.length === 1
      ? [{ locationId: 2, value: "0" }, { locationId: 0, value: "3937" }]
      : [{ locationId: 0, value: "-3937" }] } };
  });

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
  const source = createElevationProfileSource("https://example.test/ImageServer", async () => {
    calls++;
    controller.abort();
    return { data: { samples: [] } };
  });
  await assert.rejects(source.queryElevation(geometry, { signal: controller.signal }), { name: "AbortError" });
  assert.equal(calls, 1);
});
