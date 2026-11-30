import { ref } from "vue";

export function useMapStatus() {
  const status = ref("loading");

  function onViewReady() {
    status.value = "ready";
  }

  function onViewError() {
    status.value = "error";
  }

  return { status, onViewReady, onViewError };
}
