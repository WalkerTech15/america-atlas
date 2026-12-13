const overview = [[-125, 24], [-66, 50]];

export async function createMap(selectState) {
  try {
    await import("../assets/maplibre/maplibre-gl.js");
  } catch {
    throw new Error("The map renderer could not load.");
  }
  let labels;
  let data;
  try {
    const response = await fetch("data/state-boundaries.geojson");
    if (!response.ok) throw new Error();
    data = await response.json();
    labels = await fetch("data/labels.json").then(r => r.json());
    if (data.features?.length !== 50) throw new Error();
  } catch {
    throw new Error("State boundaries could not load.");
  }
  const lib = globalThis.maplibregl;
  let map;
  try {
    map = new lib.Map({
      container: "map", attributionControl: false, bounds: overview, fitBoundsOptions: { padding: 16 },
      style: {
        version: 8,
        sources: {
          terrain: { type: "image", url: "assets/relief.jpg",
            coordinates: [[-180,75],[-50,75],[-50,10],[-180,10]] },
          states: { type: "geojson", data } },
        layers: [
          { id: "water", type: "background", paint: { "background-color": "#142d40" } },
          { id: "relief", type: "raster", source: "terrain", paint: {
            "raster-contrast": 0.32, "raster-brightness-max": 0.39, "raster-saturation": 0.38
          } },
          { id: "states", type: "fill", source: "states", paint: { "fill-color": "#112536", "fill-opacity": 0.15 } },
          { id: "borders", type: "line", source: "states", paint: { "line-color": "#d6e7d8", "line-width": 1 } },
          { id: "glow", type: "line", source: "states", filter: ["==","STUSPS",""],
            paint: { "line-color": "#009dff", "line-width": 10, "line-blur": 9 } },
          { id: "outline", type: "line", source: "states", filter: ["==","STUSPS",""],
            paint: { "line-color": "#8aeaff", "line-width": 2 } }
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
  map.addControl(new lib.NavigationControl({ showCompass: false }), "top-left");
  map.addControl(new lib.ScaleControl());
  map.on("click", "states", event => selectState(event.features[0].properties.STUSPS));
  map.on("mouseenter", "states", () => map.getCanvas().style.cursor = "pointer");
  map.on("mouseleave", "states", () => map.getCanvas().style.cursor = "");

  const markers = Object.entries(labels).map(([code, point]) => {
    const element = document.createElement("span");
    element.className = "label";
    element.dataset.code = code;
    element.dataset.name = data.features.find(f => f.properties.STUSPS === code).properties.NAME;
    new lib.Marker({ element }).setLngLat(point).addTo(map);
    return element;
  });
  const labelToggle = document.querySelector("#labels");
  function updateLabels() {
    const occupied = [];
    const wide = map.getContainer().clientWidth > 830;
    for (const el of markers) {
      el.textContent = wide && !/^(MA|RI|NH|VT|CT|DE|NJ|MD|WV|HI)$/.test(el.dataset.code)
        ? el.dataset.name : el.dataset.code;
      el.hidden = !labelToggle.checked;
    }
    for (const el of markers) {
      if (el.hidden) continue;
      const box = el.getBoundingClientRect();
      el.hidden = occupied.some(b => b.right + 3 > box.left && box.right + 3 > b.left && Math.abs(b.y - box.y) < 16);
      if (!el.hidden) occupied.push(box);
    }
  }
  map.on("moveend", updateLabels);
  labelToggle.onchange = updateLabels;
  for (const id of ["borders", "relief"]) {
    document.getElementById(id).onchange = event =>
      map.setLayoutProperty(id, "visibility", event.target.checked ? "visible" : "none");
  }

  function zoom(code) {
    const feature = data.features.find(item => item.properties.STUSPS === code);
    let bounds = overview;
    if (feature) {
      bounds = new lib.LngLatBounds();
      const points = feature.geometry.coordinates.flat(feature.geometry.type === "Polygon" ? 1 : 2);
      for (const [lng, lat] of points) bounds.extend([code === "AK" && lng > 0 ? lng - 360 : lng, lat]);
    }
    map.fitBounds(bounds, { padding: 20, duration: 0 });
  }
  function select(code) {
    const selected = ["==", ["get", "STUSPS"], code];
    map.setPaintProperty("states", "fill-color", ["case", selected, "#007bff", "#112536"]);
    map.setPaintProperty("states", "fill-opacity", ["case", selected, 0.48, 0.15]);
    for (const id of ["glow", "outline"]) map.setFilter(id, selected);
    zoom(["AK", "HI"].includes(code) ? code : "");
    updateLabels();
  }
  new ResizeObserver(() => { map.resize(); updateLabels(); }).observe(map.getContainer());
  return { select, zoom };
}
