<script setup>
import "@esri/calcite-components/components/calcite-icon";
import { onBeforeUnmount, ref } from "vue";
import { useKentuckyOverlays } from "../composables/useKentuckyOverlays.js";

const props = defineProps({ webMap: Object });
const {
  imageryLayer, hillshadeLayers, imageryVisible, hillshadeVisible, opacity,
  toggleImagery, toggleHillshade, setOpacity,
} = useKentuckyOverlays(() => props.webMap);

const loadingSwipe = ref(false);
let disposed = false;
onBeforeUnmount(() => { disposed = true; });

async function changeHillshade() {
  if (loadingSwipe.value) return;
  if (customElements.get("arcgis-swipe")) {
    toggleHillshade();
    return;
  }

  loadingSwipe.value = true;
  try {
    await import("@arcgis/map-components/components/arcgis-swipe");
    if (!disposed) toggleHillshade();
  } catch (error) {
    console.error("Could not load the hillshade comparison.", error);
  } finally {
    loadingSwipe.value = false;
  }
}
</script>

<template>
  <button
    slot="top-right"
    class="overlay-button"
    type="button"
    title="Compare hillshade"
    aria-label="Compare hillshade"
    :aria-pressed="hillshadeVisible"
    :disabled="!hillshadeLayers.length || loadingSwipe"
    @click="changeHillshade"
  >
    <calcite-icon icon="compare" scale="s" aria-hidden="true"></calcite-icon>
  </button>

  <div slot="top-right" class="imagery-controls">
    <input
      v-if="imageryVisible"
      type="range"
      min="0"
      max="1"
      step="0.1"
      :value="opacity"
      aria-label="Imagery opacity"
      @input="setOpacity($event.currentTarget.valueAsNumber)"
    />
    <button
      class="overlay-button"
      type="button"
      title="Toggle imagery"
      aria-label="Toggle imagery"
      :aria-pressed="imageryVisible"
      :disabled="!imageryLayer"
      @click="toggleImagery"
    >
      <calcite-icon icon="basemap" scale="s" aria-hidden="true"></calcite-icon>
    </button>
  </div>

  <arcgis-swipe
    v-if="hillshadeVisible"
    :startLayers.prop="hillshadeLayers"
    position="50"
    label="Hillshade comparison"
  ></arcgis-swipe>
</template>

<style scoped>
.imagery-controls {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.5rem;
}

input[type="range"] {
  width: min(8rem, 32vw);
  min-height: 2rem;
  margin: 0;
}

.overlay-button {
  display: grid;
  place-items: center;
  width: 2rem;
  height: 2rem;
  padding: 0;
  border: 0;
  background: var(--calcite-color-foreground-1, white);
  color: var(--calcite-color-text-1, #222);
  box-shadow: 0 1px 2px rgb(0 0 0 / 30%);
  cursor: pointer;
}

.overlay-button:hover,
.overlay-button[aria-pressed="true"] {
  background: var(--calcite-color-foreground-2, #eee);
}

.overlay-button:focus-visible,
input[type="range"]:focus-visible {
  outline: 2px solid var(--calcite-color-brand, #007ac2);
  outline-offset: 2px;
}

.overlay-button:disabled {
  opacity: 0.6;
  cursor: default;
}

@media (pointer: coarse) {
  .overlay-button {
    width: 2.75rem;
    height: 2.75rem;
  }

  input[type="range"] {
    min-height: 2.75rem;
  }
}
</style>
