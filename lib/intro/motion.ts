// Small timing helpers for the intro timeline. Every animated value is a pure function of time,
// so any moment of the intro can be rendered on its own.

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);

/** 0 before `start`, 1 after `end`, linear in between. */
export const progress = (t: number, start: number, end: number) => clamp01((t - start) / (end - start));

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const ease = {
  inQuad: (x: number) => x * x,
  inCubic: (x: number) => x * x * x,
  outCubic: (x: number) => 1 - (1 - x) ** 3,
  inOutCubic: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2),
  inOutSine: (x: number) => -(Math.cos(Math.PI * x) - 1) / 2,
  outBack: (x: number, s = 1.70158) => 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2,
};

/**
 * Smooth curve through [time, value] keys. Uses monotone cubic interpolation, so it never
 * overshoots a key, carries its speed through the middle keys and eases in and out at the ends.
 */
export function track(keys: [number, number][]) {
  const n = keys.length;
  const ts = keys.map((k) => k[0]);
  const vs = keys.map((k) => k[1]);
  const slopes = ts.slice(0, -1).map((t, i) => (vs[i + 1] - vs[i]) / (ts[i + 1] - t));
  const tangents = ts.map((_, i) => {
    if (i === 0 || i === n - 1) return 0;
    const h0 = ts[i] - ts[i - 1];
    const h1 = ts[i + 1] - ts[i];
    const s0 = slopes[i - 1];
    const s1 = slopes[i];
    const p = (s0 * h1 + s1 * h0) / (h0 + h1);
    return (Math.sign(s0) + Math.sign(s1)) * Math.min(Math.abs(s0), Math.abs(s1), 0.5 * Math.abs(p));
  });

  return (t: number) => {
    if (t <= ts[0]) return vs[0];
    if (t >= ts[n - 1]) return vs[n - 1];
    let i = 0;
    while (t > ts[i + 1]) i++;
    const h = ts[i + 1] - ts[i];
    const u = (t - ts[i]) / h;
    const u2 = u * u;
    const u3 = u2 * u;
    return (
      (2 * u3 - 3 * u2 + 1) * vs[i] +
      (u3 - 2 * u2 + u) * h * tangents[i] +
      (-2 * u3 + 3 * u2) * vs[i + 1] +
      (u3 - u2) * h * tangents[i + 1]
    );
  };
}

/** Seeded random numbers, so the cube layout is identical on every visit. */
export function seededRandom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
