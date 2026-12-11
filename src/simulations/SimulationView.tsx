/**
 * Interactive simulations drawn on a canvas, with Start/Pause, Reset, parameter
 * sliders, live readouts, "try this" prompts and questions.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ActivityShell, Feedback, useReportStatus } from '../activities/common';
import { MultipleChoice } from '../activities/logic';
import type { ActivityProps, ActivityStatus, SimulationActivity } from '../activities/types';
import { BarChart } from '../activities/chart';
import { usePersistentState } from '../hooks/usePersistentState';
import * as M from './models';

const EXPLAIN: Record<SimulationActivity['model'], string> = {
  particles: 'Each molecule moves in a straight line, bounces off the walls and bounces off other molecules. Nothing ever slows down: that is one of the model’s assumptions.',
  ecosystem: 'Clover regrows each day. Rabbits eat clover and have babies when they eat well. Foxes eat rabbits. Every animal slowly dies of old age or hunger. Watch the waves in the graph.',
  weather: 'The sun heats water, which evaporates and forms clouds. When clouds hold too much water it falls as rain, or as snow when it is freezing. Wind blows clouds away. Very dry air means drought.',
  orbit: 'The Sun’s gravity pulls the test planet towards it while the planet’s speed carries it sideways. With the right speed the two balance and the planet orbits.',
  bounce: 'Gravity speeds the ball up as it falls. At each bounce it keeps only part of its speed (the bounciness, or coefficient of restitution), so each bounce is lower.',
  experiment: 'Each trial launches a ball. A small random gust changes each result a little, so scientists repeat trials and use the average. Change only one variable at a time.',
  telemetry: 'The game records data (telemetry) automatically every round: level, reaction time and result. Sensors are not perfect, so the raw log has blanks and duplicates to clean.',
};

function Slider({ label, value, min, max, step = 1, onChange, unit = '' }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; unit?: string }) {
  return (
    <label className="slider">
      <span>
        {label}: <strong>{value}{unit}</strong>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

/** Generic animation loop for step-based models. */
function useLoop(running: boolean, tick: () => void, fps = 30) {
  const ref = useRef(tick);
  ref.current = tick;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => ref.current(), 1000 / fps);
    return () => clearInterval(id);
  }, [running, fps]);
}

function Canvas({ draw, label, deps }: { draw: (ctx: CanvasRenderingContext2D) => void; label: string; deps: unknown[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext?.('2d');
    if (ctx) draw(ctx);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return <canvas ref={ref} width={M.W} height={M.H} className="sim-canvas" role="img" aria-label={label} />;
}

function Controls({ running, onToggle, onReset, children, startLabel = 'Start' }: { running: boolean; onToggle: () => void; onReset: () => void; children?: ReactNode; startLabel?: string }) {
  return (
    <div className="sim-controls">
      <div className="sim-buttons">
        <button type="button" className="btn primary" onClick={onToggle}>
          {running ? '⏸ Pause' : `▶ ${startLabel}`}
        </button>
        <button type="button" className="btn" onClick={onReset}>
          ↺ Reset
        </button>
      </div>
      {children}
    </div>
  );
}

// ---------------- Particles ----------------
function ParticlesSim({ onUse }: { onUse: () => void }) {
  const [p, setP] = useState(M.PARTICLE_DEFAULTS);
  const [s, setS] = useState(() => M.initParticles(M.PARTICLE_DEFAULTS));
  const [running, setRunning] = useState(false);
  useLoop(running, () => setS((x) => M.stepParticles(x)));
  const change = (np: M.ParticleParams) => { setP(np); setS(M.initParticles(np)); onUse(); };
  return (
    <div className="sim-layout">
      <Canvas
        label={`Box with ${p.count} molecules. Collisions: ${s.collisions}`}
        deps={[s]}
        draw={(ctx) => {
          ctx.fillStyle = '#f7fbff'; ctx.fillRect(0, 0, M.W, M.H);
          ctx.strokeStyle = '#457b9d'; ctx.lineWidth = 4; ctx.strokeRect(2, 2, M.W - 4, M.H - 4);
          s.ps.forEach((q, i) => { ctx.fillStyle = i % 2 ? '#e63946' : '#2a9d8f'; ctx.beginPath(); ctx.arc(q.x, q.y, 7, 0, Math.PI * 2); ctx.fill(); });
        }}
      />
      <Controls running={running} onToggle={() => { setRunning(!running); onUse(); }} onReset={() => { setRunning(false); setP(M.PARTICLE_DEFAULTS); setS(M.initParticles(M.PARTICLE_DEFAULTS)); }}>
        <Slider label="Particle count" value={p.count} min={2} max={60} onChange={(v) => change({ ...p, count: v })} />
        <Slider label="Speed" value={p.speed} min={0.5} max={6} step={0.5} onChange={(v) => change({ ...p, speed: v })} />
        <dl className="readout">
          <dt>Molecule collisions</dt><dd>{s.collisions}</dd>
          <dt>Wall bounces</dt><dd>{s.wallHits}</dd>
          <dt>Time (ticks)</dt><dd>{s.tick}</dd>
        </dl>
      </Controls>
    </div>
  );
}

// ---------------- Ecosystem ----------------
function EcosystemSim({ onUse }: { onUse: () => void }) {
  const [p, setP] = useState(M.ECO_DEFAULTS);
  const [s, setS] = useState(() => M.initEco(M.ECO_DEFAULTS));
  const [running, setRunning] = useState(false);
  useLoop(running, () => setS((x) => M.stepEco(x, p)), 20);
  const change = (np: M.EcoParams) => { setP(np); setS(M.initEco(np)); onUse(); };
  return (
    <div className="sim-layout">
      <Canvas
        label={`Day ${s.tick}. Clover ${Math.round(s.clover)}, rabbits ${Math.round(s.rabbits)}, foxes ${Math.round(s.foxes)}`}
        deps={[s]}
        draw={(ctx) => {
          ctx.fillStyle = '#fbfff4'; ctx.fillRect(0, 0, M.W, M.H);
          ctx.strokeStyle = '#ccc'; ctx.lineWidth = 1;
          for (let y = 0; y <= 4; y++) { ctx.beginPath(); ctx.moveTo(40, 20 + y * 75); ctx.lineTo(M.W - 10, 20 + y * 75); ctx.stroke(); }
          const series: [keyof (typeof s.history)[0], string, number][] = [['clover', '#52b788', 600], ['rabbits', '#b5838d', 200], ['foxes', '#e76f51', 40]];
          const hist = s.history;
          const xs = (i: number) => 40 + (i / 400) * (M.W - 50);
          for (const [k, col, max] of series) {
            ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath();
            hist.forEach((h, i) => { const y = 320 - Math.min(1, h[k] / max) * 300; if (i) ctx.lineTo(xs(i), y); else ctx.moveTo(xs(i), y); });
            ctx.stroke();
          }
          ctx.fillStyle = '#333'; ctx.font = '13px sans-serif';
          ctx.fillText(`Day ${s.tick}`, 45, 345);
          ctx.fillStyle = '#52b788'; ctx.fillText('■ clover (÷6)', 140, 345);
          ctx.fillStyle = '#b5838d'; ctx.fillText('■ rabbits (÷2)', 260, 345);
          ctx.fillStyle = '#e76f51'; ctx.fillText('■ foxes (×2.5)', 380, 345);
        }}
      />
      <Controls running={running} onToggle={() => { setRunning(!running); onUse(); }} onReset={() => { setRunning(false); setP(M.ECO_DEFAULTS); setS(M.initEco(M.ECO_DEFAULTS)); }}>
        <Slider label="Starting clover" value={p.clover} min={0} max={600} step={10} onChange={(v) => change({ ...p, clover: v })} />
        <Slider label="Starting rabbits" value={p.rabbits} min={0} max={200} onChange={(v) => change({ ...p, rabbits: v })} />
        <Slider label="Starting foxes" value={p.foxes} min={0} max={40} onChange={(v) => change({ ...p, foxes: v })} />
        <Slider label="Clover regrowth" value={p.regrow} min={1} max={10} onChange={(v) => change({ ...p, regrow: v })} />
        <dl className="readout">
          <dt>Day</dt><dd>{s.tick}</dd>
          <dt>🍀 Clover</dt><dd>{Math.round(s.clover)}</dd>
          <dt>🐇 Rabbits</dt><dd>{Math.round(s.rabbits)}</dd>
          <dt>🦊 Foxes</dt><dd>{Math.round(s.foxes)}</dd>
        </dl>
        {s.tick >= 300 && s.rabbits > 0 && s.foxes > 0 && s.clover > 0 && <Feedback kind="good">All three species survived 300 days!</Feedback>}
      </Controls>
    </div>
  );
}

// ---------------- Weather ----------------
const WEATHER_ICON: Record<M.WeatherKind, string> = { sunny: '☀️ Sunny', cloudy: '☁️ Cloudy', rain: '🌧️ Rain', snow: '❄️ Snow', storm: '⛈️ Storm', drought: '🏜️ Drought' };
function WeatherSim({ onUse }: { onUse: () => void }) {
  const [p, setP] = useState(M.WEATHER_DEFAULTS);
  const [s, setS] = useState(M.initWeather);
  const [running, setRunning] = useState(false);
  useLoop(running, () => setS((x) => M.stepWeather(x, p)), 10);
  const set = (np: M.WeatherParams) => { setP(np); onUse(); };
  return (
    <div className="sim-layout">
      <Canvas
        label={`Weather: ${s.state}. Cloud cover ${Math.round(s.cloud)} percent.`}
        deps={[s, p]}
        draw={(ctx) => {
          const sky = s.state === 'storm' ? '#5c677d' : s.state === 'drought' ? '#ffe8a3' : `rgb(${150 - s.cloud},${190 - s.cloud * 0.6},${240 - s.cloud * 0.5})`;
          ctx.fillStyle = sky; ctx.fillRect(0, 0, M.W, M.H);
          ctx.fillStyle = '#ffd60a'; ctx.beginPath(); ctx.arc(80, 70, 26 + p.temperature / 4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = p.temperature <= 0 ? '#e0f2ff' : p.humidity < 20 ? '#c9a66b' : '#2d6a4f'; ctx.fillRect(0, 300, M.W, 60);
          ctx.fillStyle = '#4ea8de'; ctx.fillRect(360, 290, 200, 20);
          // evaporation arrows
          ctx.fillStyle = 'rgba(255,255,255,0.8)';
          const ev = M.evaporation(p);
          for (let i = 0; i < Math.round(ev * 4); i++) ctx.fillText('↑', 380 + i * 30, 270 - ((s.tick * 3 + i * 20) % 120));
          // cloud
          ctx.fillStyle = `rgba(${s.state === 'storm' ? 80 : 255},${s.state === 'storm' ? 80 : 255},${s.state === 'storm' ? 90 : 255},${Math.min(1, s.cloud / 80)})`;
          const cx = 280 + ((p.wind * s.tick) / 20) % 120;
          for (const [dx, r] of [[-60, 35], [-20, 50], [30, 42], [70, 30]]) { ctx.beginPath(); ctx.arc(cx + dx, 90, r, 0, Math.PI * 2); ctx.fill(); }
          if (s.state === 'rain' || s.state === 'storm' || s.state === 'snow') {
            ctx.fillStyle = s.state === 'snow' ? '#fff' : '#1d4ed8';
            for (let i = 0; i < 40; i++) { const x = cx - 90 + ((i * 37) % 180); const y = 130 + ((s.tick * 8 + i * 29) % 160); ctx.fillText(s.state === 'snow' ? '❄' : '|', x, y); }
          }
          ctx.fillStyle = '#111'; ctx.font = 'bold 20px sans-serif'; ctx.fillText(WEATHER_ICON[s.state], 20, 30 + 0 * 1);
        }}
      />
      <Controls running={running} onToggle={() => { setRunning(!running); onUse(); }} onReset={() => { setRunning(false); setP(M.WEATHER_DEFAULTS); setS(M.initWeather()); }}>
        <Slider label="Temperature" unit=" °C" value={p.temperature} min={-10} max={40} onChange={(v) => set({ ...p, temperature: v })} />
        <Slider label="Humidity (water available)" unit="%" value={p.humidity} min={0} max={100} onChange={(v) => set({ ...p, humidity: v })} />
        <Slider label="Wind" value={p.wind} min={0} max={100} onChange={(v) => set({ ...p, wind: v })} />
        <dl className="readout">
          <dt>Weather</dt><dd>{WEATHER_ICON[s.state]}</dd>
          <dt>Cloud cover</dt><dd>{Math.round(s.cloud)}%</dd>
          <dt>Evaporation</dt><dd>{M.evaporation(p).toFixed(2)} per tick</dd>
          <dt>Total precipitation</dt><dd>{s.rainfall.toFixed(1)} mm</dd>
        </dl>
      </Controls>
    </div>
  );
}

// ---------------- Orbit ----------------
function OrbitSim({ onUse }: { onUse: () => void }) {
  const [p, setP] = useState(M.ORBIT_DEFAULTS);
  const [s, setS] = useState(() => M.initOrbit(M.ORBIT_DEFAULTS));
  const [running, setRunning] = useState(false);
  useLoop(running, () => setS((x) => M.stepOrbit(x, p)), 40);
  const change = (np: M.OrbitParams) => { setP(np); setS(M.initOrbit(np)); onUse(); };
  return (
    <div className="sim-layout">
      <Canvas
        label={`Orbit simulation. Test planet status: ${s.outcome}. Laps: ${s.laps}`}
        deps={[s]}
        draw={(ctx) => {
          ctx.fillStyle = '#0b1026'; ctx.fillRect(0, 0, M.W, M.H);
          ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(M.SUN[0], M.SUN[1], 16, 0, Math.PI * 2); ctx.fill();
          s.planets.forEach((pl, i) => {
            ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.arc(M.SUN[0], M.SUN[1], pl.r, 0, Math.PI * 2); ctx.stroke();
            ctx.fillStyle = ['#a8dadc', '#e5989b', '#90be6d'][i]; ctx.beginPath(); ctx.arc(M.SUN[0] + pl.r * Math.cos(pl.angle), M.SUN[1] + pl.r * Math.sin(pl.angle), 5, 0, Math.PI * 2); ctx.fill();
          });
          ctx.strokeStyle = '#4cc9f0'; ctx.lineWidth = 1.5; ctx.beginPath();
          s.test.trail.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
          ctx.fillStyle = '#4cc9f0'; ctx.beginPath(); ctx.arc(s.test.x, s.test.y, 7, 0, Math.PI * 2); ctx.fill();
        }}
      />
      <Controls running={running} onToggle={() => { setRunning(!running); onUse(); }} onReset={() => { setRunning(false); setS(M.initOrbit(p)); }}>
        <Slider label="Launch speed" value={p.speed} min={0} max={6} step={0.1} onChange={(v) => change({ ...p, speed: v })} />
        <Slider label="Gravity strength" value={p.gravity} min={0.5} max={2} step={0.1} onChange={(v) => change({ ...p, gravity: v })} />
        <p className="hint">Speed for a circular orbit at this distance: about {M.circularSpeed(100, p.gravity).toFixed(1)}.</p>
        <dl className="readout">
          <dt>Status</dt><dd>{s.outcome === 'flying' ? '🪐 In flight' : s.outcome === 'crashed' ? '💥 Fell into the Sun' : '🚀 Escaped'}</dd>
          <dt>Laps completed</dt><dd>{s.laps}</dd>
          <dt>Distance from Sun</dt><dd>{Math.round(Math.hypot(s.test.x - M.SUN[0], s.test.y - M.SUN[1]))}</dd>
        </dl>
      </Controls>
    </div>
  );
}

// ---------------- Bounce ----------------
function BounceSim({ onUse }: { onUse: () => void }) {
  const [p, setP] = useState(M.BOUNCE_DEFAULTS);
  const [s, setS] = useState(() => M.initBounce(M.BOUNCE_DEFAULTS));
  const [running, setRunning] = useState(false);
  const [trail, setTrail] = useState<[number, number][]>([]);
  useLoop(running, () => {
    setS((x) => {
      const n = M.stepBounce(x, p);
      if (n.resting) setRunning(false);
      return n;
    });
  }, 50);
  useEffect(() => setTrail((t) => [...t.slice(-300), [s.x, s.y]]), [s]);
  const reset = (np = p) => { setRunning(false); setS(M.initBounce(np)); setTrail([]); };
  return (
    <div className="sim-layout">
      <Canvas
        label={`Ball. Bounces: ${s.bounces}`}
        deps={[s, trail]}
        draw={(ctx) => {
          ctx.fillStyle = '#fff8f0'; ctx.fillRect(0, 0, M.W, M.H);
          ctx.fillStyle = '#6c757d'; ctx.fillRect(0, M.FLOOR + 12, M.W, M.H);
          ctx.strokeStyle = 'rgba(230,57,70,0.3)'; ctx.beginPath(); trail.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
          ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.arc(s.x, s.y, 12, 0, Math.PI * 2); ctx.fill();
        }}
      />
      <Controls running={running} startLabel="Drop" onToggle={() => { if (s.resting) reset(); setRunning(!running); onUse(); }} onReset={() => reset()}>
        <Slider label="Gravity" value={p.gravity} min={0.1} max={1.5} step={0.1} onChange={(v) => { const np = { ...p, gravity: v }; setP(np); reset(np); onUse(); }} />
        <Slider label="Bounciness" value={p.bounciness} min={0} max={1} step={0.05} onChange={(v) => { const np = { ...p, bounciness: v }; setP(np); reset(np); onUse(); }} />
        <Slider label="Sideways speed" value={p.sideways} min={0} max={6} step={0.5} onChange={(v) => { const np = { ...p, sideways: v }; setP(np); reset(np); onUse(); }} />
        <dl className="readout">
          <dt>Bounces</dt><dd>{s.bounces}</dd>
          <dt>Bounce heights</dt><dd>{s.peaks.slice(0, 6).join(', ') || '—'}</dd>
          <dt>Status</dt><dd>{s.resting ? 'Resting' : running ? 'Moving' : 'Ready'}</dd>
        </dl>
      </Controls>
    </div>
  );
}

// ---------------- Experiment ----------------
interface Trial { gravity: number; speed: number; angle: number; distance: number }
function ExperimentSim({ onUse, storageKey }: { onUse: () => void; storageKey: string }) {
  const [p, setP] = useState(M.LAUNCH_DEFAULTS);
  const [trials, setTrials] = usePersistentState<Trial[]>(`${storageKey}/trials`, []);
  const [path, setPath] = useState<[number, number][]>([]);
  const launch = () => {
    const r = M.launchDistance(p);
    setPath(r.path);
    setTrials((t) => [...t, { ...p, distance: r.distance }]);
    onUse();
  };
  const groups = new Map<string, number[]>();
  trials.forEach((t) => {
    const k = `gravity ${t.gravity}, speed ${t.speed}, angle ${t.angle}°`;
    groups.set(k, [...(groups.get(k) ?? []), t.distance]);
  });
  const maxX = Math.max(200, ...path.map((q) => q[0]));
  const maxY = Math.max(100, ...path.map((q) => q[1]));
  return (
    <div className="sim-layout">
      <Canvas
        label={path.length ? `Last launch travelled ${path[path.length - 1][0].toFixed(1)}` : 'Launch area'}
        deps={[path]}
        draw={(ctx) => {
          ctx.fillStyle = '#f1faee'; ctx.fillRect(0, 0, M.W, M.H);
          ctx.fillStyle = '#8d6e63'; ctx.fillRect(0, M.H - 30, M.W, 30);
          const sx = (x: number) => 20 + (x / maxX) * (M.W - 40);
          const sy = (y: number) => M.H - 30 - (y / maxY) * (M.H - 60);
          ctx.strokeStyle = '#1d3557'; ctx.setLineDash([5, 5]); ctx.beginPath();
          path.forEach(([x, y], i) => (i ? ctx.lineTo(sx(x), sy(y)) : ctx.moveTo(sx(x), sy(y)))); ctx.stroke(); ctx.setLineDash([]);
          if (path.length) { const [x, y] = path[path.length - 1]; ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.arc(sx(x), sy(y), 8, 0, Math.PI * 2); ctx.fill(); }
        }}
      />
      <div className="sim-controls">
        <div className="sim-buttons">
          <button type="button" className="btn primary" onClick={launch}>🚀 Launch trial</button>
          <button type="button" className="btn" onClick={() => { setTrials([]); setPath([]); }}>↺ Reset results</button>
        </div>
        <label>
          Gravity
          <select value={p.gravity} onChange={(e) => setP({ ...p, gravity: Number(e.target.value) })}>
            {[-0.5, -1, -2].map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </label>
        <Slider label="Launch speed" value={p.speed} min={6} max={18} onChange={(v) => setP({ ...p, speed: v })} />
        <Slider label="Angle" unit="°" value={p.angle} min={15} max={75} step={5} onChange={(v) => setP({ ...p, angle: v })} />
      </div>
      <table className="data-table">
        <caption>Results (average of repeated trials)</caption>
        <thead><tr><th scope="col">Setting</th><th scope="col">Trials</th><th scope="col">Distances</th><th scope="col">Average</th></tr></thead>
        <tbody>
          {[...groups.entries()].map(([k, ds]) => (
            <tr key={k}><th scope="row">{k}</th><td>{ds.length}</td><td>{ds.join(', ')}</td><td>{(ds.reduce((a, b) => a + b, 0) / ds.length).toFixed(1)}</td></tr>
          ))}
          {!trials.length && <tr><td colSpan={4}>No trials yet. Press Launch trial.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

// ---------------- Telemetry ----------------
function TelemetrySim({ onUse, storageKey }: { onUse: () => void; storageKey: string }) {
  const [rows, setRows] = usePersistentState<M.TelemetryRow[]>(`${storageKey}/log`, []);
  const [level, setLevel] = useState<1 | 2 | 3>(1);
  const [phase, setPhase] = useState<'idle' | 'wait' | 'go' | 'done'>('idle');
  const [clean, setClean] = useState(false);
  const goAt = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const record = (reactionMs: number | null, result: 'hit' | 'miss') => {
    setRows((prev) => {
      const round = prev.reduce((m, r) => Math.max(m, r.round), 0) + 1;
      const row: M.TelemetryRow = { round, level, reactionMs, result };
      const out = [...prev, row];
      // Simulated sensor glitches: sometimes an event is logged twice, sometimes a blank row appears.
      const g = Math.random();
      if (g < 0.2) out.push({ ...row, duplicate: true });
      else if (g < 0.3) out.push({ round: round + 0.5, level, reactionMs: null, result: null });
      return out;
    });
    setPhase('done');
    onUse();
  };
  const start = () => {
    setPhase('wait');
    timers.current.forEach(clearTimeout);
    const delay = 800 + Math.random() * 1500;
    timers.current = [
      setTimeout(() => {
        goAt.current = performance.now();
        setPhase('go');
        timers.current.push(setTimeout(() => record(null, 'miss'), M.LEVEL_WINDOW[level]));
      }, delay),
    ];
  };
  const tap = () => {
    if (phase === 'go') {
      timers.current.forEach(clearTimeout);
      record(Math.round(performance.now() - goAt.current), 'hit');
    } else if (phase === 'wait') {
      timers.current.forEach(clearTimeout);
      record(0, 'miss');
    }
  };
  const view = clean ? M.cleanTelemetry(rows) : rows;
  const stats = M.averageBy(M.cleanTelemetry(rows));
  return (
    <div className="telemetry">
      <div className="reaction-game">
        <label>
          Level
          <select value={level} onChange={(e) => setLevel(Number(e.target.value) as 1 | 2 | 3)} disabled={phase === 'wait' || phase === 'go'}>
            <option value={1}>1 (1.2 s to react)</option>
            <option value={2}>2 (0.8 s)</option>
            <option value={3}>3 (0.5 s)</option>
          </select>
        </label>
        <button type="button" className="btn primary" onClick={start} disabled={phase === 'wait' || phase === 'go'}>▶ Start round</button>
        <button type="button" className={`reaction-light ${phase}`} onClick={tap} aria-live="polite">
          {phase === 'go' ? 'TAP NOW!' : phase === 'wait' ? 'Wait for green…' : phase === 'done' ? 'Recorded. Start another round.' : 'Press Start round'}
        </button>
      </div>
      <div className="sim-buttons">
        <button type="button" className="btn" onClick={() => setClean(!clean)} aria-pressed={clean}>{clean ? 'Show raw data' : '🧹 Clean data'}</button>
        <button type="button" className="btn" onClick={() => setRows([])}>↺ Reset log</button>
      </div>
      <table className="data-table">
        <caption>{clean ? 'Cleaned data' : 'Raw telemetry log'} ({view.length} rows)</caption>
        <thead><tr><th scope="col">Round</th><th scope="col">Level</th><th scope="col">Reaction (ms)</th><th scope="col">Result</th></tr></thead>
        <tbody>
          {view.map((r, i) => (
            <tr key={i} className={r.reactionMs === null ? 'blank' : r.duplicate ? 'dup' : ''}>
              <td>{Number.isInteger(r.round) ? r.round : ''}</td><td>{r.level}</td><td>{r.reactionMs ?? ''}</td><td>{r.result ?? ''}</td>
            </tr>
          ))}
          {!view.length && <tr><td colSpan={4}>No data yet.</td></tr>}
        </tbody>
      </table>
      {clean && (
        <BarChart data={[1, 2, 3].map((l) => ({ label: `Level ${l} hits`, value: stats[l].hits }))} max={Math.max(3, ...[1, 2, 3].map((l) => stats[l].hits)) + 1} />
      )}
      {clean && <p className="hint">Average reaction: {[1, 2, 3].map((l) => `L${l} ${stats[l].n ? stats[l].avg + ' ms' : '—'}`).join(' · ')}</p>}
    </div>
  );
}

export function Simulation({ activity, storageKey, onStatusChange }: ActivityProps<SimulationActivity>) {
  const [used, setUsed] = usePersistentState<boolean>(`${storageKey}#used`, false);
  const [qStatus, setQStatus] = useState<ActivityStatus>('not-started');
  const onUse = useCallback(() => setUsed(true), [setUsed]);
  const onQ = useCallback((s: ActivityStatus) => setQStatus(s), []);
  useReportStatus(used && qStatus === 'complete' ? 'complete' : used || qStatus !== 'not-started' ? 'in-progress' : 'not-started', onStatusChange);
  const model = activity.model;
  return (
    <ActivityShell title={activity.title} prompt={activity.prompt} className="simulation">
      <p className="sim-explain">{EXPLAIN[model]}</p>
      {model === 'particles' && <ParticlesSim onUse={onUse} />}
      {model === 'ecosystem' && <EcosystemSim onUse={onUse} />}
      {model === 'weather' && <WeatherSim onUse={onUse} />}
      {model === 'orbit' && <OrbitSim onUse={onUse} />}
      {model === 'bounce' && <BounceSim onUse={onUse} />}
      {model === 'experiment' && <ExperimentSim onUse={onUse} storageKey={storageKey} />}
      {model === 'telemetry' && <TelemetrySim onUse={onUse} storageKey={storageKey} />}
      <div className="try-this">
        <h5>Try this</h5>
        <ul>
          {activity.tryThis.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
      <MultipleChoice activity={{ type: 'multiple-choice', title: 'What did you discover?', prompt: 'Use the simulation to answer.', questions: activity.questions }} storageKey={`${storageKey}/questions`} onStatusChange={onQ} />
    </ActivityShell>
  );
}
