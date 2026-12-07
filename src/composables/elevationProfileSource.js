import Multipoint from "@arcgis/core/geometry/Multipoint.js";
import request from "@arcgis/core/request.js";

const metersPerSurveyFoot = 1200 / 3937;
const batchSize = 500;

export function createElevationProfileSource(url, { requestSamples = request, fallback } = {}) {
  const endpoint = `${url.replace(/\/$/, "")}/getSamples`;

  async function sampleKentucky(points, spatialReference, sampledPoints, signal) {
    for (let start = 0; start < points.length; start += batchSize) {
      signal?.throwIfAborted();
      const batch = points.slice(start, start + batchSize).map(([x, y]) => [x, y]);
      const { data } = await requestSamples(endpoint, {
        method: "post",
        responseType: "json",
        signal,
        query: {
          f: "json",
          geometryType: "esriGeometryMultipoint",
          geometry: JSON.stringify({ points: batch, spatialReference: spatialReference.toJSON() }),
          returnFirstValueOnly: true,
        },
      });

      // locationId is the index within this batch. NoData points may be omitted.
      for (const { locationId, value } of data.samples) {
        if (Number.isInteger(locationId) && locationId >= 0 && locationId < batch.length &&
            typeof value === "string" && value.trim() && Number.isFinite(Number(value))) {
          sampledPoints[start + locationId][2] = Number(value) * metersPerSurveyFoot;
        }
      }
    }
  }

  return {
    async queryElevation(geometry, options = {}) {
      const { signal, noDataValue = -99999 } = options;
      const { points, spatialReference } = geometry;
      const sampledPoints = points.map(([x, y]) => [x, y, noDataValue]);

      try {
        await sampleKentucky(points, spatialReference, sampledPoints, signal);
      } catch (error) {
        if (!fallback || signal?.aborted || error.name === "AbortError") throw error;
      }

      if (fallback) {
        const missing = sampledPoints.flatMap(([,, z], index) => z === noDataValue ? [index] : []);
        if (missing.length) {
          signal?.throwIfAborted();
          const gaps = new Multipoint({ points: missing.map(index => points[index].slice(0, 2)), spatialReference });
          const result = await fallback.queryElevation(gaps, { ...options, noDataValue });
          result.geometry.points.forEach(([, , z], index) => {
            if (Number.isFinite(z) && z !== result.noDataValue) sampledPoints[missing[index]][2] = z;
          });
        }
      }

      return {
        geometry: new Multipoint({ points: sampledPoints, spatialReference, hasZ: true }),
        noDataValue,
      };
    },
  };
}
