import { frequencies, theoretical } from "./model.mjs";

const number = new Intl.NumberFormat("es-ES", { useGrouping: "always" });
const percentage = new Intl.NumberFormat("es-ES", { style: "percent", maximumFractionDigits: 2 });
const tickPercent = new Intl.NumberFormat("es-ES", { style: "percent" });
const colors = { a: "#087c68", b: "#a74422", total: "#31455d", axes: "#52665d", grid: "#e5ece6" };
const series = ["total", "a", "b"];

function line(ctx, x1, y1, x2, y2, color, width = 1, dash = [], offset = 0) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.lineDashOffset = offset;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

function point(ctx, x, y, color, hollow = false) {
  ctx.save();
  ctx.fillStyle = hollow ? "white" : color;
  ctx.strokeStyle = hollow ? color : "white";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, hollow ? 4 : 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function selectorPlot(ctx, axes, run, showTheory, selectedQ) {
  const { x, y, top, bottom } = axes;
  const observed = frequencies(run);
  if (showTheory) {
    const start = theoretical(0);
    const end = theoretical(1);
    line(ctx, x(selectedQ), top, x(selectedQ), bottom, "#a8bbb0", 1, [3, 4]);
    for (const key of ["a", "b"]) {
      line(ctx, x(0), y(start[key]), x(1), y(end[key]), colors[key], 2, [7, 4]);
    }
    const planned = theoretical(selectedQ);
    for (const key of ["a", "b"]) point(ctx, x(selectedQ), y(planned[key]), colors[key], true);
  }
  for (const key of ["a", "b"]) point(ctx, x(run.q), y(observed[key]), colors[key]);
}

function convergencePlot(ctx, axes, run, showTheory, selectedTrial) {
  const { x, y, bottom, top, left, right } = axes;
  const reference = theoretical(run.q);
  if (showTheory) {
    for (const key of series) {
      const dash = key === "b" ? 5 : 0;
      line(ctx, left, y(reference[key]), right, y(reference[key]), colors[key], 1.65, [6, 4], dash);
    }
  }

  const stride = Math.max(1, Math.floor(run.n / 1800));
  for (const key of series) {
    ctx.strokeStyle = colors[key];
    ctx.lineWidth = key === "total" ? 2 : 1.65;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(x(1), y(frequencies(run, 1)[key]));
    for (let i = 2; i < run.n; i += i < 80 ? 1 : stride) {
      ctx.lineTo(x(i), y(frequencies(run, i)[key]));
    }
    ctx.lineTo(x(run.n), y(frequencies(run)[key]));
    ctx.stroke();
  }

  if (selectedTrial !== null) line(ctx, x(selectedTrial), top, x(selectedTrial), bottom, "#81948a", 1, [3, 4]);
  const index = selectedTrial ?? run.n;
  const current = frequencies(run, index);
  for (const key of series) point(ctx, x(index), y(current[key]), colors[key]);
}

export function drawChart(canvas, { run, view, showTheory, selectedQ, selectedTrial }) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return null;
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);

  const selector = view === "selector";
  const left = 44;
  const right = width - 23;
  const top = 14;
  const bottom = height - 46;
  const observed = frequencies(run);
  const maxY = selector && Math.max(observed.a, observed.b) <= .6 ? .6 : 1;
  const x = (n) => {
    if (selector) return left + n * (right - left);
    return run.n === 1 ? (left + right) / 2 : left + (n - 1) / (run.n - 1) * (right - left);
  };
  const y = (f) => bottom - f / maxY * (bottom - top);
  const axes = { x, y, left, right, top, bottom };
  const steps = width < 360 ? 4 : 5;

  ctx.fillStyle = colors.axes;
  ctx.font = "13px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  const rows = maxY === .6 ? 6 : 5;
  for (let i = 0; i <= rows; i++) {
    const value = maxY * i / rows;
    line(ctx, left, y(value), right, y(value), colors.grid);
    ctx.fillText(tickPercent.format(value), left - 7, y(value));
  }

  ctx.textAlign = "center";
  const ticks = new Set(Array.from({ length: steps + 1 }, (_, step) =>
    selector ? step / steps : Math.round(1 + step / steps * (run.n - 1))));
  for (const tick of ticks) {
    line(ctx, x(tick), top, x(tick), bottom, colors.grid);
    ctx.fillText(selector ? tickPercent.format(tick) : number.format(tick), x(tick), bottom + 13);
  }
  ctx.fillText(selector ? "Probabilidad de elegir A" : "Jugadas realizadas", (left + right) / 2, height - 7);

  if (selector) {
    selectorPlot(ctx, axes, run, showTheory, selectedQ);
  } else {
    convergencePlot(ctx, axes, run, showTheory, selectedTrial);
  }
  return axes;
}

export function describePlot({ run, view, showTheory, selectedQ, selectedTrial }) {
  if (view === "selector") {
    const selected = theoretical(selectedQ);
    if (showTheory) {
      return `Con P(A) = ${percentage.format(selectedQ)}, las rectas dan A ${percentage.format(selected.a)} y B ${percentage.format(selected.b)}. Las rectas representan q/2 y (1 − q)/6.`;
    }
    return `Los puntos muestran las aportaciones observadas con P(A) = ${percentage.format(run.q)} en la última réplica.`;
  }
  if (selectedTrial !== null) {
    const values = frequencies(run, selectedTrial);
    return `En la jugada ${number.format(selectedTrial)} · Total ${percentage.format(values.total)} · A ${percentage.format(values.a)} · B ${percentage.format(values.b)}`;
  }
  if (showTheory) {
    const values = theoretical(run.q);
    return `Referencias de esta réplica · Total ${percentage.format(values.total)} · A ${percentage.format(values.a)} · B ${percentage.format(values.b)}`;
  }
  return "Selecciona un punto de la gráfica para leer sus frecuencias.";
}
