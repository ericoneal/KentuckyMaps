<script setup>
import "@arcgis/map-components/components/arcgis-expand";
import "@arcgis/map-components/components/arcgis-distance-measurement-2d";
import { useTemplateRef } from "vue";

const measurement = useTemplateRef("measurement");

async function updateMeasurement({ currentTarget: expand, detail }) {
  if (detail.name !== "expanded") return;

  if (expand.expanded) {
    await measurement.value.start();
  } else {
    await measurement.value.clear();
  }
}
</script>

<template>
  <arcgis-expand
    group="map-tools"
    expand-icon="measure-line"
    expand-tooltip="Measure distance"
    collapse-tooltip="Close distance measurement"
    modal-disabled
    @arcgisPropertyChange.self="updateMeasurement"
  >
    <arcgis-distance-measurement-2d ref="measurement" unit="miles"></arcgis-distance-measurement-2d>
  </arcgis-expand>
</template>
