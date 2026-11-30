import { ref, shallowRef, watch } from "vue";

export const imageryLayerId = "19746566705-layer-23";
const defaultOpacity = 0.5;

export function useKentuckyOverlays(getWebMap) {
  const imageryLayer = shallowRef();
  const hillshadeLayers = shallowRef([]);
  const imageryVisible = ref(false);
  const hillshadeVisible = ref(false);
  const opacity = ref(defaultOpacity);

  watch(getWebMap, (webMap, _, onCleanup) => {
    const imagery = webMap?.findLayerById(imageryLayerId);
    const hillshade = webMap?.allLayers.find((layer) => layer.title === "Hillshade");
    imageryLayer.value = imagery;
    hillshadeLayers.value = hillshade ? [hillshade] : [];
    imageryVisible.value = false;
    hillshadeVisible.value = false;
    if (imagery) {
      imagery.visible = false;
      setOpacity(defaultOpacity);
    }
    if (hillshade) hillshade.visible = false;

    onCleanup(() => {
      if (imagery) imagery.visible = false;
      if (hillshade) hillshade.visible = false;
    });
  }, { immediate: true });

  function setOpacity(value) {
    const layer = imageryLayer.value;
    if (!layer || !Number.isFinite(value)) return;
    opacity.value = value;
    layer.opacity = value;
  }

  function toggleImagery() {
    const layer = imageryLayer.value;
    if (!layer) return;
    setOpacity(defaultOpacity);
    imageryVisible.value = !imageryVisible.value;
    layer.visible = imageryVisible.value;
  }

  function toggleHillshade() {
    const [layer] = hillshadeLayers.value;
    if (!layer) return;
    hillshadeVisible.value = !hillshadeVisible.value;
    layer.visible = hillshadeVisible.value;
  }

  return {
    imageryLayer, hillshadeLayers, imageryVisible, hillshadeVisible, opacity,
    toggleImagery, toggleHillshade, setOpacity,
  };
}
