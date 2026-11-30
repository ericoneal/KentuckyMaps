<script setup>
import "@arcgis/map-components/components/arcgis-search";
import { useKentuckySearch } from "../composables/useKentuckySearch.js";

const { sources, clearOnInputFocus, selectResult } = useKentuckySearch();
</script>

<template>
  <arcgis-search
    :sources.prop="sources"
    search-all-disabled
    result-graphic-disabled
    auto-navigate-disabled
    @focusin="clearOnInputFocus"
    @arcgisSelectResult="selectResult"
  ></arcgis-search>
</template>

<style scoped>
arcgis-search {
  max-inline-size: clamp(10rem, calc(100vw - 5rem), 20rem);
}
</style>
