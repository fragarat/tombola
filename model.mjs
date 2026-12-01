export const MAX_TRIALS = 50_000;

export function theoretical(q) {
  const a = q / 2;
  const b = (1 - q) / 6;
  return { a, b, total: a + b };
}

export function simulate(n, q, random = Math.random) {
  if (!Number.isInteger(n) || n < 1 || n > MAX_TRIALS || !Number.isFinite(q) || q < 0 || q > 1) {
    throw new RangeError("El tamaño o la probabilidad está fuera del intervalo admitido.");
  }

  const cumulativeA = new Uint32Array(n + 1);
  const cumulativeB = new Uint32Array(n + 1);
  let playsA = 0;
  let winsA = 0;
  let winsB = 0;

  for (let i = 1; i <= n; i++) {
    const choseA = random() < q;
    const card = 1 + Math.floor(random() * 6);
    if (choseA) {
      playsA++;
      if (card % 2 === 0) winsA++;
    } else if (card === 6) {
      winsB++;
    }
    cumulativeA[i] = winsA;
    cumulativeB[i] = winsB;
  }

  return { n, q, playsA, winsA, winsB, cumulativeA, cumulativeB };
}

export function frequencies(run, i = run.n) {
  const winsA = run.cumulativeA[i];
  const winsB = run.cumulativeB[i];
  return { a: winsA / i, b: winsB / i, total: (winsA + winsB) / i };
}
