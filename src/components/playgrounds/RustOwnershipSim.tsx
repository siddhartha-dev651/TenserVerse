import { useState } from 'react';

type Kind = 'own' | 'moved' | 'ref' | 'mut';
type Step = { code: string; stack: [string, Kind][]; heap: string; note: string; error?: boolean };
const SCENES: Record<string, Step[]> = {
  Move: [
    { code: 'let s1 = String::from("hi");', stack: [['s1 → heap', 'own']], heap: 'hi', note: 's1 owns the heap buffer.' },
    { code: 'let s2 = s1;', stack: [['s1', 'moved'], ['s2 → heap', 'own']], heap: 'hi', note: 'Ownership moves to s2. Heap data is not copied.' },
    { code: 'println!("{s1}");', stack: [['s1', 'moved'], ['s2 → heap', 'own']], heap: 'hi', note: 'error[E0382]: borrow of moved value: s1', error: true },
  ],
  '&T borrow': [
    { code: 'let mut s = String::from("hi");', stack: [['s → heap', 'own']], heap: 'hi', note: 's owns the data.' },
    { code: 'let a = &s;\nlet b = &s;', stack: [['s → heap', 'own'], ['a → s', 'ref'], ['b → s', 'ref']], heap: 'hi', note: 'Many shared borrows are allowed: they only read.' },
    { code: "s.push('!');\nprintln!(\"{a}{b}\");", stack: [['s → heap', 'own'], ['a → s', 'ref'], ['b → s', 'ref']], heap: 'hi', note: 'error[E0502]: cannot borrow s as mutable while it is borrowed as immutable', error: true },
  ],
  '&mut T borrow': [
    { code: 'let mut s = String::from("hi");', stack: [['s → heap', 'own']], heap: 'hi', note: 's owns the data.' },
    { code: "let m = &mut s;\nm.push('!');", stack: [['s → heap', 'own'], ['m → s', 'mut']], heap: 'hi!', note: 'One exclusive borrow may change the data.' },
    { code: "println!(\"{s}\");\nm.push('?');", stack: [['s → heap', 'own'], ['m → s', 'mut']], heap: 'hi!', note: 'error[E0502]: cannot borrow s as immutable while it is borrowed as mutable', error: true },
  ],
};
const TONE: Record<Kind, string> = { own: 'border-cyan-400', moved: 'border-rose-400 line-through opacity-60', ref: 'border-indigo-400', mut: 'border-orange-400' };

export default function RustOwnershipSim({ code, supported }: { code: string; supported?: boolean }) {
  const [scene, setScene] = useState('Move');
  const [step, setStep] = useState(0);
  const current = SCENES[scene][step];
  return (
    <div className="glass space-y-3 p-4">
      <h4 className="font-bold text-white">Borrow checker visualizer</h4>
      {Object.keys(SCENES).map((name) => (
        <button key={name} aria-pressed={name === scene} onClick={() => { setScene(name); setStep(0); }} className={`chip ${name === scene ? 'chip-on' : ''}`}>{name}</button>
      ))}
      <pre className="overflow-x-auto rounded-lg bg-black/50 p-3 text-sm">{current.code}</pre>
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="space-y-1">Stack{current.stack.map(([name, kind]) => <div key={name} className={`rounded-lg border p-2 ${TONE[kind]}`}>{name}</div>)}</div>
        <div>Heap<div className="rounded-lg border border-emerald-400 p-2">"{current.heap}"</div></div>
      </div>
      <p role="status" className={current.error ? 'text-rose-300' : 'text-emerald-200'}>{current.note}</p>
      <button onClick={() => setStep((step + 1) % SCENES[scene].length)} className="chip chip-on">Next step ({step + 1}/{SCENES[scene].length})</button>
      <button onClick={() => navigator.clipboard?.writeText(code).catch(() => {})} className="chip">Copy module code</button>
      {supported !== false && (
        <a href={`https://play.rust-lang.org/?version=stable&edition=2021&code=${encodeURIComponent(code)}`} target="_blank" rel="noreferrer" className="chip inline-block underline">Open in Rust Playground</a>
      )}
    </div>
  );
}
