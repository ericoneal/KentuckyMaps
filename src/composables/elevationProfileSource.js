import Multipoint from "@arcgis/core/geometry/Multipoint.js";
import request from "@arcgis/core/request.js";

const metersPerSurveyFoot = 1200 / 3937;
const batchSize = 500;

export function createElevationProfileSource(url, requestSamples = request) {
  const endpoint = `${url.replace(/\/$/, "")}/getSamples`;

  return {
    async queryElevation(geometry, { signal, noDataValue = -99999 } = {}) {
      const { points, spatialReference } = geometry;
      const sampledPoints = points.map(([x, y]) => [x, y, noDataValue]);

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

      return {
        geometry: new Multipoint({ points: sampledPoints, spatialReference, hasZ: true }),
        noDataValue,
      };
    },
  };
}
