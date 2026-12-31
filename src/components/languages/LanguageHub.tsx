import { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import type { LanguageData } from '../../types/content';
import { QuizCard } from '../papers/PaperReader';
import PythonPlayground from '../playgrounds/PythonPlayground';
import PyTorchTensorSim from '../playgrounds/PyTorchTensorSim';
import RustOwnershipSim from '../playgrounds/RustOwnershipSim';
import SqlPlayground from '../playgrounds/SqlPlayground';

export default function LanguageHub({ data }: { data: LanguageData }) {
  const { language, done } = useAppStore();
  const [stage, setStage] = useState('');
  const [picked, setPicked] = useState('');
  const [copied, setCopied] = useState('');
  const key = (id: string) => `module-${data.slug}-${id}`;
  const list = data.modules.filter((m) => !stage || m.stageId === stage);
  const mod = list.find((m) => m.id === picked) ?? list[0];
  const finished = data.modules.filter((m) => done.includes(key(m.id))).length;
  const bar = (percent: number) => (
    <div className="mt-1 h-1.5 rounded bg-white/10"><div className="h-full rounded bg-emerald-400 transition-all" style={{ width: `${percent}%` }} /></div>
  );
  const pill = (id: string, name: string) => (
    <button key={id} aria-pressed={stage === id} onClick={() => setStage(id)} className={`chip ${stage === id ? 'chip-on' : ''}`}>{name}</button>
  );

  let playground = null;
  if (mod) {
    const { code, expectedOutput } = mod.codeExample;
    playground = data.language === 'Python' ? <PythonPlayground code={code} expected={expectedOutput} supported={mod.pyodideSupported} />
      : data.language === 'SQL' ? <SqlPlayground code={code} expected={expectedOutput} supported={mod.sqlJsSupported} />
      : data.language === 'Rust' ? <RustOwnershipSim code={code} supported={mod.rustPlaygroundSupported} />
      : <PyTorchTensorSim />;
  }

  return (
    <div className="space-y-4">
      <div className="glass p-4">
        <h3 className="text-lg font-bold text-white">{data.title}</h3>
        <p className="text-sm text-slate-400">{data.tagline}</p>
        <p className="mt-2 text-xs">{finished} of {data.modules.length} modules complete</p>
        {bar((finished / (data.modules.length || 1)) * 100)}
      </div>
      <div className="flex flex-wrap gap-1">{pill('', 'All')}{data.stages.map((s, i) => pill(s.id, `Stage ${i + 1}: ${s.name}`))}</div>
      <p className="text-sm text-slate-400">{data.stages.find((s) => s.id === stage)?.description}</p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {list.map((m) => (
          <li key={m.id}>
            <button onClick={() => setPicked(m.id)} aria-current={m.id === mod?.id} className={`glass h-full w-full p-3 text-left ${m.id === mod?.id ? 'ring-1 ring-cyan-400' : ''}`}>
              <span className="block font-medium text-white">{m.title}</span>
              <span className="mr-1 rounded bg-indigo-500/30 px-1.5 text-xs">{m.library}</span>
              <span className="rounded bg-orange-500/30 px-1.5 text-xs">{m.level}</span>
              <span className="ml-1 text-xs text-slate-400">{m.readTime}</span>
              {bar(done.includes(key(m.id)) ? 100 : 0)}
            </button>
          </li>
        ))}
      </ul>
      {mod && (
        <div key={mod.id} className="space-y-4">
          {(['analogy', 'concept', 'proTip'] as const).map((field) => (
            <section key={field} className="glass whitespace-pre-line p-4">
              <h4 className="font-bold text-cyan-200">{field === 'proTip' ? 'Pro tip' : field === 'analogy' ? 'Analogy' : 'Concept'}</h4>
              <p>{mod[language === 'Hinglish' ? 'hinglish' : 'english'][field]}</p>
            </section>
          ))}
          <section className="glass space-y-2 p-4">
            <div className="flex items-center justify-between">
              <h4 className="font-mono text-sm text-white">{mod.codeExample.filename}</h4>
              <button onClick={() => navigator.clipboard?.writeText(mod.codeExample.code).then(() => setCopied(mod.id), () => {})} className="chip chip-on">{copied === mod.id ? 'Copied' : 'Copy'}</button>
            </div>
            <pre className="overflow-x-auto rounded-lg bg-black/50 p-3 text-sm">{mod.codeExample.code}</pre>
            <ol className="list-decimal space-y-1 pl-5 text-sm">{mod.codeExample.lineByLine.map((line, i) => <li key={i}>{line}</li>)}</ol>
            <p className="text-sm text-slate-400">Expected output</p>
            <pre className="overflow-x-auto rounded-lg bg-black/50 p-3 text-sm text-emerald-200">{mod.codeExample.expectedOutput}</pre>
          </section>
          {playground}
          <h4 className="font-bold text-white">Quick check (+10 XP)</h4>
          <QuizCard q={{ ...mod.quiz, id: mod.id }} xpId={key(mod.id)} />
        </div>
      )}
    </div>
  );
}
