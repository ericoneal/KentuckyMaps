import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";
import { onUnmounted } from "vue";

function webUrl(value, base) {
  if (!value) return;
  const url = URL.parse(value, base);
  if (url?.protocol === "https:" || url?.protocol === "http:") return url.href;
}

function renderLandmarkPopup({ graphic }) {
  const { Name, status, Website_Link, Image } = graphic.attributes;
  const content = document.createElement("div");
  if (status) {
    const label = document.createElement("strong");
    label.textContent = "Status: ";
    content.append(label, status, document.createElement("br"));
  }

  const website = webUrl(Website_Link);
  const photo = webUrl(Image, website);
  const link = website && document.createElement("a");
  if (link) {
    link.href = website;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Visit landmark website";
    content.append(link);
  }
  if (photo) {
    const image = document.createElement("img");
    image.src = photo;
    image.alt = Name;
    image.style.width = "100%";
    image.style.maxWidth = "300px";
    if (link) link.replaceChildren(image);
    else content.append(image);
  }
  return content;
}

const sourceDefinitions = [
  {
    name: "Waterfall",
    itemId: "8907f637b54b4a059f39ac8eeb82975d",
    placeholder: "Waterfall Name",
    layerTitle: "Waterfalls",
    popupFields: ["status", "Website_Link", "Image"],
  },
  {
    name: "Arches",
    itemId: "9acb544225b5461ebc33a79698872d23",
    placeholder: "Arch Name",
    layerTitle: "Arches",
    popupFields: ["Website_Link", "Image"],
  },
  {
    name: "Overlooks",
    itemId: "85f90bdcdbb54b5098145ef406fbf7a9",
    placeholder: "Overlook Name",
    layerTitle: "Overlooks",
    popupFields: ["Website_Link", "Image"],
  },
  {
    name: "RRG Trails",
    itemId: "0b0074df55b444849d43e1e17f3e1426",
    placeholder: "Trail Name",
    field: "FIRST_name",
    popupFields: [],
  },
];

export function useKentuckySearch() {
  const sources = sourceDefinitions.map(({ itemId, name, placeholder, field = "name", popupFields }) => {
    const outFields = [field, ...popupFields];
    return {
      layer: new FeatureLayer({
        portalItem: { id: itemId },
        popupEnabled: true,
        popupTemplate: popupFields.length
          ? { title: "{Name}", outFields, content: renderLandmarkPopup }
          : { title: "{FIRST_name}" },
      }),
      name,
      placeholder,
      searchFields: [field],
      displayField: field,
      outFields,
      searchMode: "starts-with",
    };
  });
  onUnmounted(() => sources.forEach(({ layer }) => layer.destroy()));

  function clearOnInputFocus(event) {
    // The Search component exposes no search-focus event in SDK 5.2.
    if (event.composedPath()[0] instanceof HTMLInputElement && event.currentTarget.searchTerm) {
      event.currentTarget.clear();
    }
  }

  async function selectResult({ currentTarget: search, detail: { source, result } }) {
    const map = search.referenceElement;
    if (!map?.map) return;
    const geometry = result?.feature?.geometry;
    const layerTitle = sourceDefinitions.find(({ itemId }) => itemId === source.layer?.portalItem?.id)?.layerTitle;
    const layer = layerTitle && map.map.layers.find(({ title }) => title === layerTitle);
    if (layer) layer.visible = true;

    if (!geometry) return;
    const target = geometry.type === "point"
      ? { center: geometry, zoom: 16 }
      : result.target ?? geometry;
    try {
      await map.goTo(target);
    } catch (error) {
      if (error.name !== "AbortError") console.error("Could not navigate to the search result", error);
    }
  }

  return { sources, clearOnInputFocus, selectResult };
}
