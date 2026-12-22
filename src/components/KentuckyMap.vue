<script setup>
import "@arcgis/map-components/components/arcgis-map";
import "@arcgis/map-components/components/arcgis-home";
import "@arcgis/map-components/components/arcgis-expand";
import "@arcgis/map-components/components/arcgis-layer-list";
import "@arcgis/map-components/components/arcgis-legend";
import { when } from "@arcgis/core/core/reactiveUtils.js";
import ContactDialog from "./ContactDialog.vue";
import CoordinatePopup from "./CoordinatePopup.vue";
import KentuckyDistanceMeasurement from "./KentuckyDistanceMeasurement.vue";
import KentuckyElevationProfile from "./KentuckyElevationProfile.vue";
import KentuckyObliqueImagery from "./KentuckyObliqueImagery.vue";
import KentuckyOverlays from "./KentuckyOverlays.vue";
import KentuckySearch from "./KentuckySearch.vue";
import StartupDialog from "./StartupDialog.vue";
import { ref, shallowRef, useTemplateRef, watch } from "vue";
import { imageryLayerId } from "../composables/useKentuckyOverlays.js";

const productionMapId = "b2f63c76af8b45cc88905994e07a7b37";
const excludedLayerTitles = new Set([
  "World Dark Gray Reference",
  "World Dark Gray Base",
  "Elevation",
  "Hillshade",
  "Kentucky",
  "States",
  "USA - States",
]);
const status = ref("loading");
const webMap = shallowRef(null);
const mapRegion = useTemplateRef("mapRegion");
const mapElement = useTemplateRef("mapElement");
const coordinatePopup = useTemplateRef("coordinatePopup");
const elevationLayerId = "19baad09b71-layer-24";
const showStartupDialog = ref(false);

watch(webMap, (map, _, onCleanup) => {
  if (!map || showStartupDialog.value) return;
  const handle = when(
    () => map.layers.find(({ title }) => title === "Waterfalls")?.visible,
    () => { showStartupDialog.value = true; },
    { initial: true, once: true },
  );
  onCleanup(() => handle.remove());
});

function initializeMap({ currentTarget: map }) {
  status.value = "ready";
  if (webMap.value === map.map) return;
  map.constraints.geometry = map.extent.clone();
  map.map.allLayers.forEach((layer) => {
    if (excludedLayerTitles.has(layer.title) || layer.id === imageryLayerId || layer.id === elevationLayerId) {
      layer.listMode = "hide";
    }
    if (layer.id === elevationLayerId) layer.opacity = 0;
  });
  webMap.value = map.map;
}

function closeCoordinatePopup() {
  coordinatePopup.value?.reset();
  mapElement.value?.closePopup();
}
</script>

<template>
  <main ref="mapRegion" aria-label="Kentucky map" tabindex="-1">
    <arcgis-map
      ref="mapElement"
      :item-id="productionMapId"
      popup-disabled
      @arcgisViewReadyChange.self="initializeMap"
      @arcgisViewReadyError.self="status = 'error'"
      @arcgisViewClick.self="coordinatePopup?.show($event)"
      @arcgisSearchStart="coordinatePopup?.reset()"
      @arcgisSelectResult="coordinatePopup?.reset()"
    >
      <CoordinatePopup ref="coordinatePopup" slot="popup" />
      <arcgis-home slot="top-left"></arcgis-home>
      <KentuckySearch slot="top-right" />
      <arcgis-expand
        slot="top-right"
        group="map-tools"
        expand-icon="layers"
        expand-tooltip="Show layer list"
        collapse-tooltip="Hide layer list"
        modal-disabled
      >
        <arcgis-layer-list></arcgis-layer-list>
      </arcgis-expand>
      <KentuckyOverlays :web-map="webMap" />
      <KentuckyDistanceMeasurement slot="top-right" />
      <KentuckyElevationProfile slot="top-right" />
      <KentuckyObliqueImagery slot="top-right" @activate="closeCoordinatePopup" />
      <arcgis-expand
        slot="bottom-left"
        group="map-tools"
        expand-icon="legend"
        expand-tooltip="Show legend"
        collapse-tooltip="Hide legend"
        modal-disabled
      >
        <arcgis-legend></arcgis-legend>
      </arcgis-expand>
      <ContactDialog />
    </arcgis-map>
    <StartupDialog v-if="showStartupDialog" @dismiss="mapRegion?.focus()" />
    <p v-if="status !== 'ready'" class="map-status" role="status">
      {{ status === "error" ? "The Kentucky map could not load." : "Loading Kentucky map…" }}
    </p>
  </main>
</template>

<style scoped>
main,
arcgis-map {
  display: block;
  width: 100%;
  height: 100%;
}

main {
  position: relative;
}

.map-status {
  position: absolute;
  inset-block-start: 1rem;
  inset-inline-start: 1rem;
  margin: 0;
  padding: 0.5rem 0.75rem;
  background: white;
  color: #222;
  font: 1rem system-ui, sans-serif;
  pointer-events: none;
}
</style>
