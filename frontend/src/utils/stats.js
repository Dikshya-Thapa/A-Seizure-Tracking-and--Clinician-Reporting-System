// Inverse of the standard normal upper tail: z such that P(Z > z) = p (0 < p <= 0.5).
// Abramowitz and Stegun 26.2.23, error below 5e-4.
export function zUpper(p) {
  const t = Math.sqrt(-2 * Math.log(p));
  return t - (2.515517 + 0.802853 * t + 0.010328 * t * t) / (1 + 1.432788 * t + 0.189269 * t * t + 0.001308 * t ** 3);
}

// Wilson score interval for a proportion. Bonferroni: pass the number of comparisons (k).
export function wilson(successes, n, k = 1, alpha = 0.05) {
  if (!n) return { low: 0, high: 0 };
  const z = zUpper(alpha / (2 * k));
  const p = successes / n;
  const d = 1 + (z * z) / n;
  const centre = (p + (z * z) / (2 * n)) / d;
  const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
  return { low: Math.max(0, centre - half), high: Math.min(1, centre + half) };
}