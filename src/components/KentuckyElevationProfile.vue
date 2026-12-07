<script setup>
import "@arcgis/map-components/components/arcgis-expand";
import "@arcgis/map-components/components/arcgis-elevation-profile";
import ElevationLayer from "@arcgis/core/layers/ElevationLayer.js";
import { computed, onUnmounted, useTemplateRef } from "vue";
import { elevationLayerId } from "../composables/useElevation.js";
import { createElevationProfileSource } from "../composables/elevationProfileSource.js";

const props = defineProps({ webMap: Object });
const fallback = new ElevationLayer({
  url: "https://elevation3d.arcgis.com/arcgis/rest/services/WorldElevation3D/Terrain3D/ImageServer",
});
const profiles = computed(() => {
  const url = props.webMap?.findLayerById(elevationLayerId)?.url;
  return url ? [{ type: "query", title: "Terrain (KyFromAbove / Esri)", source: createElevationProfileSource(url, { fallback }) }] : [];
});
const profile = useTemplateRef("profile");

function onExpandChange({ currentTarget, detail }) {
  if (detail.name === "expanded" && !currentTarget.expanded) return profile.value?.clear();
}

onUnmounted(() => fallback.destroy());
</script>

<template>
  <arcgis-expand
    group="map-tools"
    expand-icon="altitude"
    expand-tooltip="Show elevation profile"
    collapse-tooltip="Close elevation profile"
    modal-disabled
    @arcgisPropertyChange.self="onExpandChange"
  >
    <arcgis-elevation-profile
      v-if="profiles.length"
      ref="profile"
      :profiles.prop="profiles"
      distance-unit="miles"
      elevation-unit="feet"
      hide-select-button
    ></arcgis-elevation-profile>
    <p v-else>The Kentucky elevation layer is unavailable.</p>
  </arcgis-expand>
</template>

<style scoped>
arcgis-elevation-profile {
  inline-size: min(24rem, calc(100vw - 2rem));
}
</style>
