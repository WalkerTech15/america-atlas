import { createMap } from "./map.js";

const picker = document.querySelector("#state");
const status = document.querySelector("#app-status");
const search = document.querySelector("[type=search]");
const states = [...picker.options].slice(1);
let atlas;

function selectState(code) {
  picker.value = code;
  document.querySelector("#overview").textContent = code ? "State overview" : "National overview";
  const option = picker.selectedOptions[0];
  document.querySelector("h1").textContent = code ? option.text : "50 states";
  document.querySelector("#code").textContent = code || "—";
  document.querySelector("#fips").textContent = option.dataset.fips || "—";
  document.querySelector("#zoom").disabled = !code;
  atlas?.select(code);
}

for (const state of states) {
  document.querySelector("#names").append(new Option(state.value, state.text));
}
search.addEventListener("input", () => search.setCustomValidity(""));
search.form.addEventListener("submit", event => {
  event.preventDefault();
  const query = search.value.trim().toUpperCase();
  const match = states.find(s => s.value === query || s.text.toUpperCase() === query);
  if (!match) {
    search.setCustomValidity("Enter a state name or postal code.");
    search.reportValidity();
    return;
  }
  selectState(match.value);
  search.value = "";
});
picker.addEventListener("change", () => selectState(picker.value));
selectState(picker.value);
try {
  atlas = await createMap(selectState);
  atlas.select(picker.value);
  document.querySelector("fieldset").disabled = false;
  document.querySelector("#zoom").onclick = () => atlas.zoom(picker.value);
  document.querySelector("#reset").onclick = () => selectState("");
  status.hidden = true;
} catch (error) {
  document.querySelector("#map").hidden = true;
  status.textContent = `${error.message} Use the state list to explore.`;
}
