<script setup>
import "@arcgis/map-components/components/arcgis-popup";
import "@esri/calcite-components/components/calcite-action";
import { onBeforeUnmount, ref, useTemplateRef } from "vue";
import { formatCoordinates } from "../composables/formatCoordinates.js";

const popup = useTemplateRef("popup");
const coordinates = ref(null);
const featurePopup = ref(false);
const copyStatus = ref("");
let pendingClick;

function reset() {
  pendingClick?.abort();
  pendingClick = undefined;
  coordinates.value = null;
  featurePopup.value = false;
  copyStatus.value = "";
}

async function show({ currentTarget: map, detail }) {
  const { mapPoint, x, y, pointerType } = detail;
  const measurement = map.querySelector("arcgis-distance-measurement-2d");
  const profile = map.querySelector("arcgis-elevation-profile");
  if (!mapPoint || map.querySelector("arcgis-oriented-imagery-viewer") ||
      measurement?.state === "measuring" || profile?.state === "creating") return;

  const position = formatCoordinates(mapPoint);
  reset();
  const controller = new AbortController();
  pendingClick = controller;
  const features = [];
  try {
    const stream = await map.fetchPopupFeatures({ x, y }, {
      pointerType,
      defaultPopupTemplateEnabled: popup.value?.defaultPopupTemplateEnabled,
      signal: controller.signal,
    });
    for await (const feature of stream) features.push(feature);
  } catch {
    // If a layer cannot be queried, the map point is still available.
  }
  if (controller.signal.aborted) return;
  pendingClick = undefined;
  coordinates.value = position;
  featurePopup.value = features.length > 0;
  if (features.length) {
    popup.value.content = null;
    popup.value.heading = null;
    const featureStream = (async function* () { yield* features; })();
    await map.openPopup({ featureStream, location: mapPoint });
  } else if (position) {
    const content = document.createElement("div");
    for (const label of [`Latitude: ${position.latitude}`, `Longitude: ${position.longitude}`]) {
      const row = document.createElement("div");
      row.textContent = label;
      content.append(row);
    }
    await map.openPopup({ features: [], location: mapPoint, title: "Coordinates", content });
  } else {
    map.closePopup();
  }
}

async function copyCoordinates() {
  const position = coordinates.value;
  if (!position) return;
  let status;
  try {
    await navigator.clipboard.writeText(position.text);
    status = "Coordinates copied";
  } catch {
    status = "Could not copy coordinates";
  }
  if (coordinates.value === position) copyStatus.value = status;
}

function onPopupChange({ detail }) {
  if (detail.name === "open" && !popup.value.open) reset();
}

onBeforeUnmount(reset);
defineExpose({ show, reset });
</script>

<template>
  <arcgis-popup ref="popup" @arcgisPropertyChange.self="onPopupChange">
    <calcite-action
      v-if="coordinates"
      slot="actions-end"
      icon="copy"
      :text="copyStatus || (featurePopup ? `Copy ${coordinates.text}` : 'Copy coordinates')"
      :title="`Copy ${coordinates.text}`"
      text-enabled
      @click="copyCoordinates"
    ></calcite-action>
    <span slot="actions-end" class="visually-hidden" role="status">{{ copyStatus }}</span>
  </arcgis-popup>
</template>

<style scoped>
.visually-hidden {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
</style>
