import request from "@arcgis/core/request.js";
import { onScopeDispose, ref, watch } from "vue";

export const elevationLayerId = "19baad09b71-layer-24";

export function useElevation(getWebMap, requestElevation = request) {
  const elevation = ref(null);
  const elevationVisible = ref(false);
  let elevationLayer;
  let pendingRequest;
  let fadeTimer;

  function resetReadout() {
    pendingRequest?.abort();
    pendingRequest = undefined;
    clearTimeout(fadeTimer);
    elevation.value = null;
    elevationVisible.value = false;
  }

  watch(getWebMap, (webMap) => {
    resetReadout();
    elevationLayer = webMap?.findLayerById(elevationLayerId);
    if (elevationLayer) {
      elevationLayer.opacity = 0;
      elevationLayer.listMode = "hide";
    }
  }, { immediate: true, flush: "sync" });
  onScopeDispose(resetReadout);

  function showElevation(value) {
    clearTimeout(fadeTimer);
    elevation.value = value;
    elevationVisible.value = true;
    fadeTimer = setTimeout(() => {
      elevationVisible.value = false;
    }, 1500);
  }

  async function queryElevation(mapPoint) {
    if (!mapPoint?.spatialReference) return;
    pendingRequest?.abort();
    const url = elevationLayer?.url;
    if (!url) {
      pendingRequest = undefined;
      showElevation(null);
      return;
    }

    const controller = new AbortController();
    pendingRequest = controller;
    try {
      const { data } = await requestElevation(`${url.replace(/\/$/, "")}/identify`, {
        responseType: "json",
        signal: controller.signal,
        query: {
          f: "json",
          geometryType: "esriGeometryPoint",
          geometry: JSON.stringify({
            x: mapPoint.x,
            y: mapPoint.y,
            spatialReference: mapPoint.spatialReference.toJSON(),
          }),
          returnCatalogItems: false,
        },
      });
      if (pendingRequest !== controller) return;
      const value = data?.value;
      const text = typeof value === "string" || typeof value === "number" ? String(value) : "";
      showElevation(text.trim() && Number.isFinite(Number(text)) ? text : null);
    } catch {
      if (pendingRequest === controller) showElevation(null);
    } finally {
      if (pendingRequest === controller) pendingRequest = undefined;
    }
  }

  return { elevation, elevationVisible, queryElevation };
}
