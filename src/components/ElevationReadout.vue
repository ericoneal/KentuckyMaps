<script setup>
defineProps({
  value: { type: String, default: null },
  visible: Boolean,
});
</script>

<template>
  <div class="elevation-readout" :class="{ visible }" role="status">
    <span v-if="visible">Elevation: {{ value ?? "--" }}</span>
    <span v-else aria-hidden="true">Elevation: {{ value ?? "--" }}</span>
  </div>
</template>

<style scoped>
.elevation-readout {
  position: absolute;
  left: 50%;
  bottom: 30px;
  transform: translateX(-50%);
  z-index: 200;
  padding: 6px 12px;
  background: rgb(0 0 0 / 70%);
  color: #fff;
  font-family: Arial, sans-serif;
  font-size: 14px;
  border-radius: 6px;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.8s ease;
}

.elevation-readout.visible {
  opacity: 1;
}
</style>
