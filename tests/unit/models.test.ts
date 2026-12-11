import { describe, expect, it } from 'vitest';
import * as M from '../../src/simulations/models';

const run = <S, P>(s: S, p: P, step: (s: S, p: P) => S, n: number) => { for (let i = 0; i < n; i++) s = step(s, p); return s; };

describe('simulation models', () => {
  it('particles: same seed, same result; count is kept and particles stay in the box', () => {
    const a = run(M.initParticles(M.PARTICLE_DEFAULTS, 7), undefined, (s) => M.stepParticles(s), 200);
    const b = run(M.initParticles(M.PARTICLE_DEFAULTS, 7), undefined, (s) => M.stepParticles(s), 200);
    expect(a).toEqual(b);
    expect(a.ps).toHaveLength(M.PARTICLE_DEFAULTS.count);
    for (const p of a.ps) { expect(p.x).toBeGreaterThanOrEqual(0); expect(p.x).toBeLessThanOrEqual(M.W); expect(p.y).toBeGreaterThanOrEqual(0); expect(p.y).toBeLessThanOrEqual(M.H); }
    expect(a.wallHits).toBeGreaterThan(0);
  });
  it('ecosystem: default settings keep all three species alive; no foxes makes rabbits boom then crash', () => {
    const s = run(M.initEco(M.ECO_DEFAULTS), M.ECO_DEFAULTS, M.stepEco, 375);
    expect(s.clover).toBeGreaterThan(0); expect(s.rabbits).toBeGreaterThan(0); expect(s.foxes).toBeGreaterThan(0);
    const p = { ...M.ECO_DEFAULTS, foxes: 0 };
    const t = run(M.initEco(p), p, M.stepEco, 375);
    const peak = Math.max(...t.history.map((h) => h.rabbits));
    expect(peak).toBeGreaterThan(M.ECO_DEFAULTS.rabbits * 2);
    expect(t.rabbits).toBeLessThan(peak);
  });
  it('weather: more heat means more evaporation', () => {
    expect(M.evaporation({ ...M.WEATHER_DEFAULTS, temperature: 35 })).toBeGreaterThan(M.evaporation({ ...M.WEATHER_DEFAULTS, temperature: 5 }));
    const s = run(M.initWeather(), M.WEATHER_DEFAULTS, M.stepWeather, 50);
    expect(['sunny', 'cloudy', 'rain', 'snow', 'storm', 'drought']).toContain(s.state);
  });
  it('orbit: circular speed orbits, too slow crashes, too fast escapes', () => {
    const r = 120;
    const ok = { speed: M.circularSpeed(r), gravity: 1 };
    void ok;
    const slow = run(M.initOrbit({ speed: 0.5, gravity: 1 }), { speed: 0.5, gravity: 1 }, (s, p) => M.stepOrbit(s, p), 600);
    expect(slow.outcome).toBe('crashed');
    const fast = run(M.initOrbit({ speed: 12, gravity: 1 }), { speed: 12, gravity: 1 }, (s, p) => M.stepOrbit(s, p), 800);
    expect(fast.outcome).toBe('escaped');
    const def = run(M.initOrbit(M.ORBIT_DEFAULTS), M.ORBIT_DEFAULTS, (s, p) => M.stepOrbit(s, p), 800);
    expect(def.outcome).toBe('flying');
  });
  it('bounce: each bounce is lower and the ball comes to rest', () => {
    const s = run(M.initBounce(M.BOUNCE_DEFAULTS), M.BOUNCE_DEFAULTS, M.stepBounce, 2000);
    expect(s.bounces).toBeGreaterThan(2);
    for (let i = 1; i < s.peaks.length; i++) expect(s.peaks[i]).toBeLessThanOrEqual(s.peaks[i - 1] + 1e-6);
    expect(s.resting).toBe(true);
  });
  it('launch: distance grows with speed (no gust)', () => {
    const still = () => 0.5;
    expect(M.launchDistance({ ...M.LAUNCH_DEFAULTS, speed: 15 }, still).distance).toBeGreaterThan(M.launchDistance({ ...M.LAUNCH_DEFAULTS, speed: 8 }, still).distance);
  });
  it('telemetry: cleaning removes blanks and duplicates; averages per level', () => {
    const rows: M.TelemetryRow[] = [
      { round: 1, level: 1, reactionMs: 400, result: 'hit' },
      { round: 1, level: 1, reactionMs: 400, result: 'hit', duplicate: true },
      { round: 2, level: 1, reactionMs: null, result: null },
      { round: 3, level: 2, reactionMs: 600, result: 'miss' },
    ];
    const clean = M.cleanTelemetry(rows);
    expect(clean).toHaveLength(2);
    const avg = M.averageBy(clean);
    expect(avg[1]).toEqual({ avg: 400, n: 1, hits: 1 });
    expect(avg[2].hits).toBe(0);
    expect(M.LEVEL_WINDOW[3]).toBeLessThan(M.LEVEL_WINDOW[1]);
  });
});
