<script setup>
import "@arcgis/map-components/components/arcgis-map";
import "@arcgis/map-components/components/arcgis-home";
import "@arcgis/map-components/components/arcgis-track";
import KentuckySearch from "./KentuckySearch.vue";
import { useMapStatus } from "../composables/useMapStatus.js";

const productionMapId = "b2f63c76af8b45cc88905994e07a7b37";
const { status, onViewReady, onViewError } = useMapStatus();

function initializeMap({ currentTarget: map }) {
  map.constraints.geometry = map.extent.clone();
  onViewReady();
}
</script>

<template>
  <main aria-label="Kentucky map">
    <arcgis-map
      :item-id="productionMapId"
      popup-component-enabled
      @arcgisViewReadyChange.self="initializeMap"
      @arcgisViewReadyError="onViewError"
    >
      <arcgis-home slot="top-left"></arcgis-home>
      <arcgis-track slot="top-left"></arcgis-track>
      <KentuckySearch slot="top-right" />
    </arcgis-map>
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
