import { useEffect, useState } from 'react';

const N = 5, GOAL = 24;
const MOVES = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const next = (s: number, a: number) => {
  const r = Math.floor(s / N) + MOVES[a][0], c = (s % N) + MOVES[a][1];
  return r < 0 || r >= N || c < 0 || c >= N ? s : r * N + c;
};
const reward = (s: number, hazards: number[]) => (s === GOAL ? 10 : hazards.includes(s) ? -5 : -0.1);
const best = (row: number[]) => row.indexOf(Math.max(...row));

function solve(hazards: number[]) {
  const q = Array.from({ length: N * N }, () => [0, 0, 0, 0]);
  for (let episode = 0; episode < 800; episode++) {
    for (let s = 0, i = 0; s !== GOAL && i < 60; i++) {
      const a = Math.random() < 0.2 ? Math.floor(Math.random() * 4) : best(q[s]);
      const t = next(s, a);
      q[s][a] += 0.5 * (reward(t, hazards) + (t === GOAL ? 0 : 0.9 * Math.max(...q[t])) - q[s][a]);
      s = t;
    }
  }
  const path = [0];
  for (let s = 0; s !== GOAL && path.length < N * N; path.push(s)) s = next(s, best(q[s]));
  return path;
}

export default function RlGridSimulator() {
  const [hazards, setHazards] = useState([6, 8, 12, 17]);
  const [path, setPath] = useState<number[]>([]);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (i >= path.length - 1) return;
    const timer = setTimeout(() => setI(i + 1), 350);
    return () => clearTimeout(timer);
  }, [i, path]);
  const reset = () => { setPath([]); setI(0); };
  const agent = path[i] ?? 0;
  const score = path.slice(1, i + 1).reduce((sum, s) => sum + reward(s, hazards), 0);
  return (
    <div className="glass space-y-3 p-5">
      <h3 className="font-bold text-white">RL grid (Q-learning)</h3>
      <p className="text-sm text-slate-400">Goal +10, hazard -5, other moves -0.1. Tap a cell to add or remove a hazard.</p>
      <div className="grid max-w-xs grid-cols-5 gap-1">
        {Array.from({ length: N * N }, (_, s) => (
          <button key={s} aria-label={`Cell ${s + 1}`} disabled={s === 0 || s === GOAL}
            onClick={() => { setHazards(hazards.includes(s) ? hazards.filter((h) => h !== s) : [...hazards, s]); reset(); }}
            className={`aspect-square rounded-lg border text-sm ${s === agent ? 'border-cyan-300 bg-cyan-400/40' : s === GOAL ? 'bg-emerald-500/30' : hazards.includes(s) ? 'bg-orange-500/30' : path.slice(0, i).includes(s) ? 'bg-indigo-500/30' : 'border-white/10'}`}>
            {s === agent ? 'AI' : s === GOAL ? '+10' : hazards.includes(s) ? '-5' : ''}
          </button>
        ))}
      </div>
      <button onClick={() => { setI(0); setPath(solve(hazards)); }} className="chip chip-on">Run</button>
      <button onClick={reset} className="chip">Reset</button>
      <p role="status">Score: {score.toFixed(1)}</p>
    </div>
  );
}
