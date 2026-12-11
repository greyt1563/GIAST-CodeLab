/**
 * Pure simulation models. Each model has parameters, a state and a step()
 * function with no browser dependencies, so they can be unit-tested.
 * Rendering lives in SimulationView.tsx.
 */

export type Rng = () => number;
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------- Particles ----------------
export interface ParticleParams { count: number; speed: number }
export interface ParticleState { ps: { x: number; y: number; vx: number; vy: number }[]; collisions: number; wallHits: number; tick: number }
export const PARTICLE_DEFAULTS: ParticleParams = { count: 20, speed: 2 };
export const W = 560;
export const H = 360;
const PR = 7;

export function initParticles(p: ParticleParams, seed = 1): ParticleState {
  const rnd = mulberry32(seed);
  const ps = Array.from({ length: p.count }, () => {
    const a = rnd() * Math.PI * 2;
    return { x: PR + rnd() * (W - 2 * PR), y: PR + rnd() * (H - 2 * PR), vx: Math.cos(a) * p.speed, vy: Math.sin(a) * p.speed };
  });
  return { ps, collisions: 0, wallHits: 0, tick: 0 };
}

export function stepParticles(s: ParticleState): ParticleState {
  const ps = s.ps.map((q) => ({ ...q }));
  let { collisions, wallHits } = s;
  for (const q of ps) {
    q.x += q.vx;
    q.y += q.vy;
    if (q.x < PR || q.x > W - PR) { q.vx *= -1; q.x = Math.max(PR, Math.min(W - PR, q.x)); wallHits++; }
    if (q.y < PR || q.y > H - PR) { q.vy *= -1; q.y = Math.max(PR, Math.min(H - PR, q.y)); wallHits++; }
  }
  for (let i = 0; i < ps.length; i++)
    for (let j = i + 1; j < ps.length; j++) {
      const a = ps[i];
      const b = ps[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy);
      if (d < 2 * PR && d > 0) {
        // Elastic collision of equal masses: swap the velocity components along the line of centres.
        const nx = dx / d;
        const ny = dy / d;
        const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
        if (rel > 0) {
          a.vx -= rel * nx; a.vy -= rel * ny;
          b.vx += rel * nx; b.vy += rel * ny;
          collisions++;
        }
        // Separate them so they never stay stuck together (the "fused agents" bug in Week 35).
        const push = (2 * PR - d) / 2;
        a.x -= nx * push; a.y -= ny * push;
        b.x += nx * push; b.y += ny * push;
      }
    }
  return { ps, collisions, wallHits, tick: s.tick + 1 };
}

// ---------------- Ecosystem (clover, rabbits, foxes) ----------------
export interface EcoParams { clover: number; rabbits: number; foxes: number; regrow: number }
export interface EcoState { clover: number; rabbits: number; foxes: number; tick: number; history: { clover: number; rabbits: number; foxes: number }[] }
export const ECO_DEFAULTS: EcoParams = { clover: 300, rabbits: 40, foxes: 8, regrow: 5 };
const CLOVER_MAX = 600;

export function initEco(p: EcoParams): EcoState {
  const s = { clover: p.clover, rabbits: p.rabbits, foxes: p.foxes };
  return { ...s, tick: 0, history: [s] };
}

/** Discrete predator–prey model with a food-limited prey (one tick = one "day"). */
export function stepEco(s: EcoState, p: EcoParams): EcoState {
  const C = s.clover;
  const R = s.rabbits;
  const F = s.foxes;
  const growth = ((p.regrow * 1.6) / 100) * C * (1 - C / CLOVER_MAX) + 0.5; // clover regrows (and a few seeds blow in)
  const eaten = Math.min(C, (0.002 * C * R) / (1 + C / 200)); // rabbits eat clover (a full rabbit eats less)
  const rabbitsBorn = 0.2 * eaten; // food becomes new rabbits
  const rabbitsEaten = Math.min(R, (0.004 * R * F) / (1 + R / 150)); // foxes catch rabbits
  const rabbitsDie = 0.02 * R; // old age
  const foxesBorn = 0.35 * rabbitsEaten; // food becomes new foxes
  const foxesDie = 0.05 * F; // foxes lose energy and die without food
  let clover = C + growth - eaten;
  let rabbits = R + rabbitsBorn - rabbitsEaten - rabbitsDie;
  let foxes = F + foxesBorn - foxesDie;
  clover = Math.max(0, Math.min(CLOVER_MAX, clover));
  rabbits = rabbits < 1 ? 0 : rabbits; // fewer than one animal = extinct
  foxes = foxes < 1 ? 0 : foxes;
  const snap = { clover, rabbits, foxes };
  const history = s.history.length >= 400 ? [...s.history.slice(1), snap] : [...s.history, snap];
  return { ...snap, tick: s.tick + 1, history };
}

// ---------------- Weather and the water cycle ----------------
export interface WeatherParams { temperature: number; humidity: number; wind: number }
export interface WeatherState { cloud: number; rainfall: number; tick: number; state: WeatherKind }
export type WeatherKind = 'sunny' | 'cloudy' | 'rain' | 'snow' | 'storm' | 'drought';
export const WEATHER_DEFAULTS: WeatherParams = { temperature: 20, humidity: 50, wind: 10 };

export function initWeather(): WeatherState {
  return { cloud: 20, rainfall: 0, tick: 0, state: 'sunny' };
}

export function evaporation(p: WeatherParams): number {
  // Warmer air and wetter ground evaporate more water.
  return Math.max(0, (p.temperature + 10) / 40) * (p.humidity / 100) * 2;
}

export function stepWeather(s: WeatherState, p: WeatherParams): WeatherState {
  let cloud = s.cloud + evaporation(p) - p.wind * 0.02;
  let rainfall = s.rainfall;
  let state: WeatherKind;
  if (p.humidity < 20) {
    cloud = Math.max(0, cloud - 2);
    state = 'drought';
  } else if (cloud > 70) {
    const fall = (cloud - 60) * 0.1;
    cloud -= fall;
    rainfall += fall;
    state = p.temperature <= 0 ? 'snow' : p.wind > 50 ? 'storm' : 'rain';
  } else {
    state = cloud > 35 ? 'cloudy' : 'sunny';
  }
  cloud = Math.max(0, Math.min(100, cloud));
  return { cloud, rainfall, tick: s.tick + 1, state };
}

// ---------------- Orbits ----------------
export interface OrbitParams { speed: number; gravity: number }
export interface Body { x: number; y: number; vx: number; vy: number; trail: [number, number][] }
export interface OrbitState { test: Body; planets: { r: number; angle: number; period: number }[]; tick: number; outcome: 'flying' | 'crashed' | 'escaped'; laps: number; lastAngle: number }
export const ORBIT_DEFAULTS: OrbitParams = { speed: 3.2, gravity: 1 };
export const SUN: [number, number] = [W / 2, H / 2];
const GM = 1000;

export function circularSpeed(r: number, gravity = 1): number {
  return Math.sqrt((GM * gravity) / r);
}

export function initOrbit(p: OrbitParams): OrbitState {
  const r = 100;
  return {
    test: { x: SUN[0], y: SUN[1] - r, vx: p.speed, vy: 0, trail: [] },
    // Fixed reference planets: closer planets go round faster (Kepler's third law: period ∝ r^1.5).
    planets: [50, 140, 170].map((pr) => ({ r: pr, angle: Math.random() * 6.28, period: 2 * Math.PI * Math.sqrt(pr ** 3 / GM) })),
    tick: 0,
    outcome: 'flying',
    laps: 0,
    lastAngle: Math.atan2(-r, 0),
  };
}

export function stepOrbit(s: OrbitState, p: OrbitParams, substeps = 4): OrbitState {
  if (s.outcome !== 'flying') return s;
  let { x, y, vx, vy } = s.test;
  let outcome: OrbitState['outcome'] = 'flying';
  for (let i = 0; i < substeps; i++) {
    const dx = SUN[0] - x;
    const dy = SUN[1] - y;
    const r2 = dx * dx + dy * dy;
    const r = Math.sqrt(r2);
    if (r < 16) { outcome = 'crashed'; break; }
    const a = (GM * p.gravity) / r2;
    vx += (a * dx) / r / substeps;
    vy += (a * dy) / r / substeps;
    x += vx / substeps;
    y += vy / substeps;
    if (r > 1200) { outcome = 'escaped'; break; }
  }
  const angle = Math.atan2(y - SUN[1], x - SUN[0]);
  const laps = s.lastAngle < -Math.PI / 2 && angle >= -Math.PI / 2 && s.lastAngle > -Math.PI ? s.laps + 1 : s.laps;
  const trail = [...s.test.trail.slice(-600), [x, y] as [number, number]];
  return {
    test: { x, y, vx, vy, trail },
    planets: s.planets.map((pl) => ({ ...pl, angle: pl.angle + (2 * Math.PI) / pl.period })),
    tick: s.tick + 1,
    outcome,
    laps,
    lastAngle: angle,
  };
}

// ---------------- Bounce ----------------
export interface BounceParams { gravity: number; bounciness: number; sideways: number }
export interface BounceState { x: number; y: number; vx: number; vy: number; bounces: number; lastPeak: number; peaks: number[]; resting: boolean; tick: number }
export const BOUNCE_DEFAULTS: BounceParams = { gravity: 0.5, bounciness: 0.7, sideways: 0 };
export const FLOOR = H - 12;

export function initBounce(p: BounceParams): BounceState {
  return { x: 40, y: 40, vx: p.sideways, vy: 0, bounces: 0, lastPeak: FLOOR - 40, peaks: [], resting: false, tick: 0 };
}

export function stepBounce(s: BounceState, p: BounceParams): BounceState {
  if (s.resting) return s;
  let { x, y, vx, vy, bounces, lastPeak } = s;
  const peaks = s.peaks;
  vy += p.gravity;
  x += vx;
  y += vy;
  if (x > W - 12 || x < 12) { vx = -vx * p.bounciness; x = Math.max(12, Math.min(W - 12, x)); }
  let newPeaks = peaks;
  if (y >= FLOOR) {
    y = FLOOR;
    vy = -vy * p.bounciness;
    vx *= 0.98;
    bounces++;
    lastPeak = 0;
    if (Math.abs(vy) < 0.8) return { x, y, vx: 0, vy: 0, bounces, lastPeak, peaks, resting: true, tick: s.tick + 1 };
  }
  // Record the height of each bounce at its highest point (vy changes from negative to positive).
  if (vy > 0 && s.vy <= 0 && bounces > 0) newPeaks = [...peaks, Math.round(FLOOR - y)];
  lastPeak = Math.max(lastPeak, FLOOR - y);
  return { x, y, vx, vy, bounces, lastPeak, peaks: newPeaks, resting: false, tick: s.tick + 1 };
}

// ---------------- Launch experiment ----------------
export interface LaunchParams { gravity: number; speed: number; angle: number }
export const LAUNCH_DEFAULTS: LaunchParams = { gravity: -1, speed: 12, angle: 45 };

/** Distance travelled by a launched projectile with a small random gust (so repeated trials vary a little). */
export function launchDistance(p: LaunchParams, rnd: Rng = Math.random): { distance: number; path: [number, number][] } {
  const g = Math.abs(p.gravity);
  const a = (p.angle * Math.PI) / 180;
  const gust = (rnd() - 0.5) * 0.6;
  let vx = p.speed * Math.cos(a) + gust;
  let vy = p.speed * Math.sin(a);
  let x = 0;
  let y = 0;
  const path: [number, number][] = [[0, 0]];
  for (let i = 0; i < 2000; i++) {
    x += vx;
    y += vy;
    vy -= g;
    vx *= 0.999;
    if (y < 0) {
      path.push([x, 0]);
      break;
    }
    path.push([x, y]);
  }
  return { distance: Math.round(x * 10) / 10, path };
}

// ---------------- Telemetry (reaction game) ----------------
export interface TelemetryRow { round: number; level: 1 | 2 | 3; reactionMs: number | null; result: 'hit' | 'miss' | null; duplicate?: boolean }

/** Remove blank rows and duplicate events. Pure, unit-tested. */
export function cleanTelemetry(rows: TelemetryRow[]): TelemetryRow[] {
  const seen = new Set<number>();
  return rows.filter((r) => {
    if (r.reactionMs === null || r.result === null) return false;
    if (seen.has(r.round)) return false;
    seen.add(r.round);
    return true;
  });
}

export function averageBy(rows: TelemetryRow[]): Record<number, { avg: number; n: number; hits: number }> {
  const out: Record<number, { avg: number; n: number; hits: number }> = {};
  for (const lvl of [1, 2, 3]) {
    const rs = rows.filter((r) => r.level === lvl && r.reactionMs !== null);
    const sum = rs.reduce((a, r) => a + (r.reactionMs ?? 0), 0);
    out[lvl] = { avg: rs.length ? Math.round(sum / rs.length) : 0, n: rs.length, hits: rs.filter((r) => r.result === 'hit').length };
  }
  return out;
}

/** The time window (ms) to react at each level: harder levels give less time. */
export const LEVEL_WINDOW: Record<1 | 2 | 3, number> = { 1: 1200, 2: 800, 3: 500 };
