<script setup>
import "@arcgis/map-components/components/arcgis-expand";
import "@arcgis/map-components/components/arcgis-elevation-profile";
import ElevationLayer from "@arcgis/core/layers/ElevationLayer.js";
import { onUnmounted, useTemplateRef } from "vue";

const terrain = new ElevationLayer({
  url: "https://elevation3d.arcgis.com/arcgis/rest/services/WorldElevation3D/Terrain3D/ImageServer",
});
const profiles = [{ type: "query", title: "Ground", source: terrain }];
const profile = useTemplateRef("profile");

function onExpandChange({ currentTarget, detail }) {
  if (detail.name === "expanded" && !currentTarget.expanded) return profile.value?.clear();
}

onUnmounted(() => terrain.destroy());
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
      ref="profile"
      :profiles.prop="profiles"
      distance-unit="miles"
      elevation-unit="feet"
      hide-select-button
    ></arcgis-elevation-profile>
  </arcgis-expand>
</template>

<style scoped>
arcgis-elevation-profile {
  inline-size: min(24rem, calc(100vw - 2rem));
}
</style>
