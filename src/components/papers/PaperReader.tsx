import { useState, type ReactNode } from 'react';
import { glossary } from '../../data';
import { useAppStore } from '../../store/useAppStore';
import type { LangKey, Paper, QuizQuestion } from '../../types/content';
import PaperPrestigeCard from './PaperPrestigeCard';
import { Glossed, label, Term, Value } from './richText';

export function QuizCard({ q, xpId }: { q: QuizQuestion; xpId: string }) {
  const [pick, setPick] = useState<number>();
  const complete = useAppStore((s) => s.complete);
  const answered = pick !== undefined;
  const tone = (i: number) =>
    answered && i === q.correctIndex ? 'border-emerald-400 text-emerald-200'
      : i === pick ? 'border-rose-400 text-rose-200' : 'border-white/10';
  return (
    <div className="glass space-y-2 p-4">
      <p className="font-medium text-white">{q.question}</p>
      {q.options.map((option, i) => (
        <button key={i} disabled={answered} className={`chip block w-full border text-left ${tone(i)}`}
          onClick={() => { setPick(i); if (i === q.correctIndex) complete(xpId, 10); }}>{option}</button>
      ))}
      {answered && (
        <div role="status">
          <p>{pick === q.correctIndex ? 'Correct.' : 'Not quite.'} {q.explanation}</p>
          <button onClick={() => setPick(undefined)} className="text-sm text-indigo-300 underline">Try again</button>
        </div>
      )}
    </div>
  );
}

export default function PaperReader({ paper, onBack }: { paper: Paper; onBack: () => void }) {
  const { level, language } = useAppStore();
  const lang = language.toLowerCase() as LangKey;
  const terms = [...paper.glossaryTerms,
    ...glossary.filter((g) => !paper.glossaryTerms.some((t) => t.term.toLowerCase() === g.term.toLowerCase()))];
  const rich = (text: string) => <Glossed text={text} terms={terms} />;
  const { beginner, intermediate, advanced } = paper.levels;
  const entries = (o: object): [string, ReactNode][] =>
    Object.entries(o).map(([k, v]) => [label(k), rich(String(v))]);

  const sections: [string, ReactNode][] =
    level === 'Beginner' ? entries(beginner[lang])
    : level === 'Intermediate' ? [
        ...entries(intermediate[lang]),
        ['Architecture steps', <Value v={intermediate.architectureSteps} />],
        ['API and vector link', <Value v={intermediate.apiAndVectorLink} />],
        ['Key benchmarks', <Value v={intermediate.keyBenchmarks} />],
      ]
    : [
        ['Equations', advanced.equations.map((e) => (
          <div key={e.name} className="mb-3">
            <p className="text-white">{e.name}</p>
            <pre className="overflow-x-auto rounded-lg bg-black/40 p-3 text-cyan-200">{e.formula}</pre>
            <p>{rich(e.explanation)}</p>
          </div>
        ))],
        ['Trade-offs', <Value v={advanced.tradeOffs} />],
        ['Limitations', <Value v={advanced.limitations} />],
        ['Research takeaways', <Value v={advanced.researchTakeaways} />],
      ];

  return (
    <div className="space-y-4">
      <button onClick={onBack} className="chip chip-on">Back to track</button>
      <PaperPrestigeCard paper={paper} />
      {sections.map(([title, body]) => (
        <section key={title} className="glass p-5 leading-relaxed">
          <h4 className="mb-2 font-bold text-white">{title}</h4>
          {body}
        </section>
      ))}
      <p className="flex flex-wrap gap-3">{paper.glossaryTerms.map((t) => <Term key={t.term} entry={t} />)}</p>
      <h4 className="text-lg font-bold text-white">Quiz</h4>
      {paper.quiz.map((q) => <QuizCard key={`${paper.id}-${q.id}`} q={q} xpId={`${paper.id}-${q.id}`} />)}
    </div>
  );
}
