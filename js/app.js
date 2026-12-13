import { createMap } from "./map.js";

const picker = document.querySelector("#state");
const detail = document.querySelector("#detail");
const status = document.querySelector("#app-status");
let focusState;

function selectState(code) {
  picker.value = code;
  const option = picker.selectedOptions[0];
  detail.textContent = code
    ? `${option.text} · ${code} · State FIPS ${option.dataset.fips}`
    : "50 states";
  focusState?.(code);
}

picker.addEventListener("change", () => selectState(picker.value));
try {
  focusState = await createMap(selectState);
  selectState(picker.value);
  status.textContent = "Map ready.";
} catch (error) {
  document.querySelector("#map").hidden = true;
  status.textContent = `${error.message} Use the state list to explore.`;
}
