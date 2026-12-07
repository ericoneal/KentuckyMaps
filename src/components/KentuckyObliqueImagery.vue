<script setup>
import "@arcgis/map-components/components/arcgis-expand";
import "@arcgis/map-components/components/arcgis-oriented-imagery-viewer";
import OrientedImageryLayer from "@arcgis/core/layers/OrientedImageryLayer.js";
import { onUnmounted, ref } from "vue";

const emit = defineEmits(["activate"]);
const expanded = ref(false);
const layerStatus = ref("loading");
const layer = new OrientedImageryLayer({
  url: "https://services3.arcgis.com/ghsX9CKghMvyYjBU/arcgis/rest/services/KentuckyFromAbove_dates/FeatureServer/0",
});

async function onExpandChange({ currentTarget, detail }) {
  if (detail.name !== "expanded") return;
  expanded.value = currentTarget.expanded;
  if (!expanded.value) return;
  emit("activate");
  try {
    await layer.load();
    layerStatus.value = "ready";
  } catch {
    layerStatus.value = "error";
  }
}

onUnmounted(() => layer.destroy());
</script>

<template>
  <arcgis-expand
    group="map-tools"
    expand-icon="oriented-imagery-widget"
    expand-tooltip="Show oblique imagery"
    collapse-tooltip="Close oblique imagery"
    modal-disabled
    @arcgisPropertyChange.self="onExpandChange"
  >
    <arcgis-oriented-imagery-viewer
      v-if="expanded && layerStatus === 'ready'"
      :layer.prop="layer"
      navigation-tool-active
      label="KentuckyFromAbove oblique imagery"
    ></arcgis-oriented-imagery-viewer>
    <p v-else-if="expanded" class="imagery-status" role="status">
      {{ layerStatus === "error" ? "Oblique imagery is unavailable." : "Loading oblique imagery…" }}
    </p>
  </arcgis-expand>
</template>

<style scoped>
arcgis-oriented-imagery-viewer {
  inline-size: min(30rem, calc(100vw - 2rem));
  block-size: min(25rem, 45dvh);
}
.imagery-status {
  margin: 0;
  padding: 0.75rem;
}
</style>
