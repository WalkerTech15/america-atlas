const overview = [[-125, 24], [-66, 50]];

export async function createMap(selectState) {
  try {
    await import("../assets/maplibre/maplibre-gl.js");
  } catch {
    throw new Error("The map renderer could not load.");
  }
  let data;
  try {
    const response = await fetch("data/state-boundaries.geojson");
    if (!response.ok) throw new Error();
    data = await response.json();
    if (data.features?.length !== 50) throw new Error();
  } catch {
    throw new Error("State boundaries could not load.");
  }
  const lib = globalThis.maplibregl;
  let map;
  try {
    map = new lib.Map({
      container: "map", bounds: overview, fitBoundsOptions: { padding: 16 },
      style: {
        version: 8,
        sources: { states: { type: "geojson", data } },
        layers: [
          { id: "water", type: "background", paint: { "background-color": "#142d40" } },
          { id: "states", type: "fill", source: "states", paint: { "fill-color": "#598379" } },
          { id: "borders", type: "line", source: "states", paint: { "line-color": "#d6e7d8", "line-width": 1 } }
        ]
      }
    });
  } catch {
    throw new Error("WebGL map rendering is unavailable.");
  }
  try {
    await new Promise((resolve, reject) => {
      map.once("load", resolve);
      map.once("error", () => reject(new Error("The map could not be drawn.")));
    });
  } catch (error) {
    map.remove();
    throw error;
  }
  map.addControl(new lib.NavigationControl({ showCompass: false }));
  map.on("click", "states", event => selectState(event.features[0].properties.STUSPS));
  return code => {
    map.setPaintProperty("states", "fill-color", ["case", ["==", ["get", "STUSPS"], code], "#e4b86b", "#598379"]);
    const feature = data.features.find(item => item.properties.STUSPS === code);
    let bounds = overview;
    if (feature) {
      bounds = new lib.LngLatBounds();
      const points = feature.geometry.coordinates.flat(feature.geometry.type === "Polygon" ? 1 : 2);
      for (const [lng, lat] of points) bounds.extend([code === "AK" && lng > 0 ? lng - 360 : lng, lat]);
    }
    map.fitBounds(bounds, { padding: 20, duration: 0 });
  };
}
