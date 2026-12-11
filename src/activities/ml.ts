/**
 * Small, real machine-learning maths used by the Advanced Program activities.
 * Pure functions (no randomness), so they are easy to test and to explain.
 */

export interface Confusion {
  tp: number;
  fp: number;
  tn: number;
  fn: number;
  accuracy: number;
  precision: number;
  recall: number;
}

/** Confusion matrix for "score >= threshold means positive". */
export function confusion(items: { score: number; actual: boolean }[], threshold: number): Confusion {
  let tp = 0, fp = 0, tn = 0, fn = 0;
  for (const it of items) {
    const predicted = it.score >= threshold;
    if (predicted && it.actual) tp++;
    else if (predicted && !it.actual) fp++;
    else if (!predicted && it.actual) fn++;
    else tn++;
  }
  const n = items.length || 1;
  return {
    tp, fp, tn, fn,
    accuracy: (tp + tn) / n,
    // With no positive predictions, precision is undefined; report 0 so the goal is not met by predicting nothing.
    precision: tp + fp ? tp / (tp + fp) : 0,
    recall: tp + fn ? tp / (tp + fn) : 0,
  };
}

export interface Neighbour<L> {
  index: number;
  distance: number;
  label: L;
}

/**
 * k-nearest neighbours with Euclidean distance. Ties in distance keep data order;
 * a tied vote goes to the tied label whose nearest member is closest.
 */
export function knn<L extends string>(points: { x: number; y: number; label: L }[], q: { x: number; y: number }, k: number): { label: L; neighbours: Neighbour<L>[]; votes: Record<string, number> } {
  if (!points.length) throw new Error('knn needs at least one point');
  const kk = Math.max(1, Math.min(Math.floor(k), points.length));
  const neighbours = points
    .map((p, index) => ({ index, distance: Math.hypot(p.x - q.x, p.y - q.y), label: p.label }))
    .sort((a, b) => a.distance - b.distance || a.index - b.index)
    .slice(0, kk);
  const votes: Record<string, number> = {};
  for (const n of neighbours) votes[n.label] = (votes[n.label] ?? 0) + 1;
  const best = Math.max(...Object.values(votes));
  // neighbours are sorted nearest first, so the first tied label found is the nearest one.
  const label = neighbours.find((n) => votes[n.label] === best)!.label;
  return { label, neighbours, votes };
}

/** Least-squares line y = m·x + b. */
export function leastSquares(points: { x: number; y: number }[]): { m: number; b: number } {
  const n = points.length;
  if (n < 2) throw new Error('need at least two points');
  const mx = points.reduce((s, p) => s + p.x, 0) / n;
  const my = points.reduce((s, p) => s + p.y, 0) / n;
  let sxy = 0, sxx = 0;
  for (const p of points) {
    sxy += (p.x - mx) * (p.y - my);
    sxx += (p.x - mx) ** 2;
  }
  const m = sxx ? sxy / sxx : 0;
  return { m, b: my - m * mx };
}

/** Mean squared error of the line y = m·x + b on the points. */
export function mse(points: { x: number; y: number }[], m: number, b: number): number {
  return points.reduce((s, p) => s + (p.y - (m * p.x + b)) ** 2, 0) / (points.length || 1);
}
