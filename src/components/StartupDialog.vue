<script setup>
import "@esri/calcite-components/components/calcite-button";
import "@esri/calcite-components/components/calcite-dialog";
import { ref } from "vue";

const emit = defineEmits(["dismiss"]);
const open = ref(true);

function dismiss() {
  open.value = false;
  emit("dismiss");
}
</script>

<template>
  <Teleport to="body">
    <calcite-dialog :open="open" heading="Kentucky Stuff" modal @calciteDialogClose.self="dismiss">
      <p>
        The Waterfall, Arches, and Overlook layers are the outstanding dataset gathered by
        Bill Fultz and Christopher Morris.
        <br />
        <a href="https://www.kylandforms.com/index.php" target="_blank" rel="noopener noreferrer">
          Kentucky Waterfalls
        </a>
      </p>
      <p class="offline-warning">
        <strong>
          Note: This site depends on a reliable web connection. Do not depend on it for navigation
          in the field, as many of these areas have no cell connection.
        </strong>
      </p>
      <calcite-button slot="footer-end" kind="neutral" @click="open = false">Close</calcite-button>
    </calcite-dialog>
  </Teleport>
</template>

<style scoped>
.offline-warning {
  color: var(--calcite-color-status-danger, #b30000);
}
</style>
