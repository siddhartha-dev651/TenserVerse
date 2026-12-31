import { useEffect, useMemo, useState } from 'react';
import { allQuestions } from '../../data';
import { useAppStore } from '../../store/useAppStore';
import type { ArenaQuestion } from '../../types/content';

const KEY = 'tensorverse_mistakes';
const readMistakes = (): string[] => {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '[]'); } catch { return []; }
};
const FILTERS = {
  topic: ['All', 'Python', 'Rust', 'SQL', 'PyTorch', 'AI & Papers'],
  difficulty: ['All', 'basic', 'medium', 'advanced'],
  type: ['All', 'code-output', 'bug-hunt', 'architecture'],
};
const MODES = { drill: 'Topic Drill', mock: 'Timed Mock Test', vault: 'Mistake Vault' };
type Mode = keyof typeof MODES;

function Question({ q, feedback, onPick }: { q: ArenaQuestion; feedback: boolean; onPick: (i: number) => void }) {
  const [pick, setPick] = useState<number>();
  const [hint, setHint] = useState(false);
  const shown = feedback && pick !== undefined;
  return (
    <div className="glass space-y-2 p-4">
      <p className="text-xs text-orange-300">{q.topic}, {q.subtopic}, {q.difficulty}, {q.type}</p>
      <p className="font-medium text-white">{q.question}</p>
      {q.codeSnippet && <pre className="overflow-x-auto rounded-lg bg-black/50 p-3 text-sm">{q.codeSnippet}</pre>}
      {q.options.map((option, i) => (
        <button key={i} disabled={shown} onClick={() => { setPick(i); onPick(i); }}
          className={`chip block w-full whitespace-pre-wrap border text-left ${shown && i === q.correctIndex ? 'border-emerald-400 text-emerald-200' : shown && i === pick ? 'border-rose-400 text-rose-200' : 'border-white/10'}`}>
          {option}
        </button>
      ))}
      {feedback && <button onClick={() => setHint(!hint)} className="text-sm text-indigo-300 underline">{hint ? 'Hide hint' : 'Show Hinglish Hint'}</button>}
      {hint && <p className="text-orange-300">{q.hinglishHint}</p>}
      {shown && <p role="status">{pick === q.correctIndex ? 'Correct.' : 'Not quite.'} {q.explanation}</p>}
    </div>
  );
}

export default function PracticeArena() {
  const complete = useAppStore((s) => s.complete);
  const [mode, setMode] = useState<Mode>('drill');
  const [filter, setFilter] = useState({ topic: 'All', difficulty: 'All', type: 'All' });
  const [round, setRound] = useState(0);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [deadline, setDeadline] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [mistakes, setMistakes] = useState(readMistakes);

  // Fixed per session, so a vault question stays on screen after it is cleared.
  const queue = useMemo(() => {
    const saved = readMistakes();
    const pool = allQuestions.filter((q) =>
      (['topic', 'difficulty', 'type'] as const).every((k) => filter[k] === 'All' || q[k] === filter[k]) &&
      (mode !== 'vault' || saved.includes(q.id)));
    return mode === 'mock'
      ? pool.map((q) => [Math.random(), q] as const).sort((a, b) => a[0] - b[0]).slice(0, 20).map((x) => x[1])
      : pool;
  }, [mode, filter, round]);

  const position = mode === 'mock' ? Object.keys(answers).length : index;
  const left = deadline ? Math.max(0, Math.ceil((deadline - now) / 1000)) : 900;
  const over = mode === 'mock' && deadline > 0 && (left === 0 || position === queue.length);
  useEffect(() => {
    if (!deadline || over) return;
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [deadline, over]);

  const restart = () => { setIndex(0); setAnswers({}); setDeadline(0); setRound((r) => r + 1); };
  const record = (q: ArenaQuestion, pick: number) => {
    const right = pick === q.correctIndex;
    const next = right ? readMistakes().filter((id) => id !== q.id) : [...new Set([...readMistakes(), q.id])];
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage blocked or full */ }
    setMistakes(next);
    if (right) complete(`arena-${q.id}`, 10);
    if (mode === 'mock') setAnswers((a) => ({ ...a, [q.id]: pick }));
  };

  const current = queue[position];
  const bySubtopic: Record<string, [number, number]> = {};
  queue.forEach((q) => {
    const tally = (bySubtopic[q.subtopic] ??= [0, 0]);
    tally[1]++;
    if (answers[q.id] === q.correctIndex) tally[0]++;
  });

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-white">Practice Arena ({allQuestions.length} questions)</h2>
      <div className="flex flex-wrap gap-1">
        {(Object.keys(MODES) as Mode[]).map((m) => (
          <button key={m} aria-pressed={m === mode} onClick={() => { setMode(m); restart(); }} className={`chip ${m === mode ? 'chip-on' : ''}`}>
            {MODES[m]}{m === 'vault' && ` (${mistakes.length})`}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(FILTERS) as (keyof typeof FILTERS)[]).map((k) => (
          <select key={k} aria-label={k} value={filter[k]} onChange={(e) => { setFilter({ ...filter, [k]: e.target.value }); restart(); }}
            className="rounded-lg border border-white/10 bg-slate-900 px-2 py-1 text-sm">
            {FILTERS[k].map((v) => <option key={v} value={v}>{v === 'All' ? `${k}: All` : v}</option>)}
          </select>
        ))}
      </div>
      {!queue.length ? <p className="glass p-4">{mode === 'vault' ? 'No saved mistakes for these filters.' : 'No questions match these filters.'}</p>
        : mode === 'mock' && !deadline ? (
          <button onClick={() => { setNow(Date.now()); setDeadline(Date.now() + 900_000); }} className="chip chip-on">Start {queue.length}-question test (15 min)</button>
        ) : over ? (
          <div className="glass space-y-2 p-4">
            <p className="text-xl text-white">Score: {queue.filter((q) => answers[q.id] === q.correctIndex).length} / {queue.length}</p>
            {Object.entries(bySubtopic).map(([name, [ok, total]]) => (
              <div key={name}>
                <p className="text-sm">{name}: {ok}/{total} ({Math.round((ok / total) * 100)}%)</p>
                <div className="h-1 rounded bg-cyan-400" style={{ width: `${(ok / total) * 100}%` }} />
              </div>
            ))}
            <button onClick={restart} className="chip chip-on">New test</button>
          </div>
        ) : current && (
          <>
            <p className="text-sm text-cyan-200">Question {position + 1} of {queue.length}{mode === 'mock' && `, ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} left`}</p>
            <Question key={`${round}-${current.id}`} q={current} feedback={mode !== 'mock'} onPick={(i) => record(current, i)} />
            {mode !== 'mock' && (
              <button onClick={() => (index + 1 < queue.length ? setIndex(index + 1) : restart())} className="chip chip-on">{index + 1 < queue.length ? 'Next' : 'Restart'}</button>
            )}
          </>
        )}
    </div>
  );
}
