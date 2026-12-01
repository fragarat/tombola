import { MAX_TRIALS, frequencies, simulate } from "./model.mjs";
import { describePlot, drawChart } from "./chart.mjs";

const byId = (id) => document.getElementById(id);
const form = byId("controls");
const trials = byId("trials");
const weight = byId("weight");
const theory = byId("theory");
const canvas = byId("chart");
const chartReading = byId("chart-reading");
const presets = [...document.querySelectorAll("[data-trials]")];
const views = [...document.querySelectorAll("[data-view]")];
const number = new Intl.NumberFormat("es-ES", { useGrouping: "always" });
const percent = new Intl.NumberFormat("es-ES", { style: "percent", maximumFractionDigits: 2 });
const integerPercent = new Intl.NumberFormat("es-ES", { style: "percent" });
const defaultTrials = Number(trials.defaultValue);
const defaultWeight = Number(weight.defaultValue);
trials.max = String(MAX_TRIALS);
let run;
let view = "convergence";
let selectedTrial = null;
let axes = null;
let runCount = 0;
let history = [];

function selectedProbability() {
  return weight.valueAsNumber / 100;
}

function updateControls() {
  const weightText = integerPercent.format(selectedProbability());
  byId("weight-value").textContent = weightText;
  weight.setAttribute("aria-valuetext", weightText);
  for (const preset of presets) {
    preset.setAttribute("aria-pressed", String(trials.valueAsNumber === Number(preset.dataset.trials)));
  }
  byId("pending").hidden = run.n === trials.valueAsNumber && run.q === selectedProbability();
}

function updatePlot() {
  const selector = view === "selector";
  byId("chart-title").textContent = selector ? "Premios según la probabilidad de elegir A" : "Frecuencias relativas acumuladas";
  byId("chart-description").textContent = selector
    ? "Compara qué proporción de todas las jugadas da premio en cada caja."
    : "Cada frecuencia se calcula sobre todas las jugadas realizadas hasta ese punto.";
  byId("legend-total").hidden = selector;
  byId("legend-theory").hidden = !theory.checked;
  canvas.setAttribute("aria-describedby", selector
    ? "chart-description chart-reading"
    : "chart-description chart-reading chart-keys");
  canvas.tabIndex = selector ? -1 : 0;
  const options = { run, view, showTheory: theory.checked, selectedQ: selectedProbability(), selectedTrial };
  axes = drawChart(canvas, options);
  chartReading.textContent = describePlot(options);
}

function writeRow(target, heading, values) {
  const row = target.insertRow();
  const head = document.createElement("th");
  head.scope = "row";
  head.textContent = heading;
  row.append(head);
  for (const value of values) row.insertCell().textContent = value;
}

function updateResults() {
  const wins = run.winsA + run.winsB;
  const playsB = run.n - run.playsA;
  const observed = frequencies(run);
  const counts = { total: wins, a: run.winsA, b: run.winsB };

  for (const name of ["total", "a", "b"]) {
    byId(name + "-frequency").textContent = percent.format(observed[name]);
    byId(name + "-count").textContent = `${number.format(counts[name])} de ${number.format(run.n)} jugadas`;
  }

  byId("run-label").textContent = `Réplica ${runCount} · ${number.format(run.n)} ensayos · P(A) = ${integerPercent.format(run.q)}`;
  const countRows = byId("count-rows");
  countRows.replaceChildren();
  writeRow(countRows, "A", [run.winsA, run.playsA - run.winsA, run.playsA].map(number.format));
  writeRow(countRows, "B", [run.winsB, playsB - run.winsB, playsB].map(number.format));
  const countTotal = byId("count-total");
  countTotal.replaceChildren();
  writeRow(countTotal, "Total", [wins, run.n - wins, run.n].map(number.format));
  byId("conditional").textContent = wins
    ? `Entre los premios, el ${percent.format(run.winsA / wins)} procede de A y el ${percent.format(run.winsB / wins)} de B.`
    : "Esta réplica no tuvo premios. La proporción de premios de cada caja queda sin definir.";

  const historyRows = byId("history");
  historyRows.replaceChildren();
  for (const entry of history) {
    writeRow(historyRows, number.format(entry.id), [number.format(entry.n), integerPercent.format(entry.q), percent.format(entry.frequency)]);
  }
}

function runSimulation() {
  run = simulate(trials.valueAsNumber, selectedProbability());
  runCount++;
  selectedTrial = null;
  history = [{ id: runCount, n: run.n, q: run.q, frequency: frequencies(run).total }, ...history].slice(0, 4);
  updateControls();
  updateResults();
  updatePlot();
}

for (const preset of presets) {
  preset.addEventListener("click", () => {
    trials.value = preset.dataset.trials;
    updateControls();
  });
}

trials.addEventListener("input", updateControls);
weight.addEventListener("input", () => {
  updateControls();
  if (view === "selector") updatePlot();
});
form.addEventListener("submit", (event) => {
  event.preventDefault();
  runSimulation();
});

byId("reset").addEventListener("click", () => {
  trials.value = defaultTrials;
  weight.value = defaultWeight;
  theory.checked = false;
  history = [];
  runCount = 0;
  activateView("convergence");
  runSimulation();
});

function activateView(nextView) {
  view = nextView;
  selectedTrial = null;
  for (const button of views) {
    button.setAttribute("aria-pressed", String(button.dataset.view === view));
  }
}

for (const button of views) {
  button.addEventListener("click", () => {
    activateView(button.dataset.view);
    updatePlot();
  });
}

theory.addEventListener("change", updatePlot);

canvas.addEventListener("pointerdown", (event) => {
  if (view !== "convergence" || !axes) return;
  const offset = event.clientX - canvas.getBoundingClientRect().left;
  const fraction = Math.max(0, Math.min(1, (offset - axes.left) / (axes.right - axes.left)));
  selectedTrial = 1 + Math.round(fraction * (run.n - 1));
  updatePlot();
});

canvas.addEventListener("keydown", (event) => {
  if (view !== "convergence" || !["ArrowLeft", "ArrowRight", "Home", "End", "Escape"].includes(event.key)) return;
  event.preventDefault();
  const base = selectedTrial ?? run.n;
  if (event.key === "Escape") selectedTrial = null;
  if (event.key === "Home") selectedTrial = 1;
  if (event.key === "End") selectedTrial = run.n;
  if (event.key === "ArrowLeft") selectedTrial = Math.max(1, base - 1);
  if (event.key === "ArrowRight") selectedTrial = Math.min(run.n, base + 1);
  updatePlot();
});

runSimulation();
new ResizeObserver(updatePlot).observe(canvas);
