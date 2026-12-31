import type { ReactNode } from 'react';
import { useAppStore } from '../../store/useAppStore';
import type { GlossaryRef, Json } from '../../types/content';

export const label = (k: string) =>
  k.replace(/([A-Z])/g, ' $1').toLowerCase().replace(/^./, (c) => c.toUpperCase());

export function Term({ entry, children }: { entry: GlossaryRef; children?: ReactNode }) {
  const hinglish = useAppStore((s) => s.language === 'Hinglish');
  return (
    <span className="group relative inline-block">
      <button type="button" className="cursor-help text-cyan-200 underline decoration-dotted">{children ?? entry.term}</button>
      <span role="tooltip" className="invisible absolute bottom-full left-0 z-20 w-56 rounded-lg border border-cyan-400/40 bg-slate-900 p-3 text-sm text-slate-200 group-focus-within:visible group-hover:visible">
        {entry.shortDefinition}
        {hinglish && <span className="mt-1 block text-orange-300">{entry.hinglishCue}</span>}
      </span>
    </span>
  );
}

export function Glossed({ text, terms }: { text: string; terms: GlossaryRef[] }) {
  if (!terms.length) return <>{text}</>;
  const words = terms.map((t) => t.term).sort((a, b) => b.length - a.length)
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const parts = text.split(new RegExp(`(?<![\\p{L}\\p{N}])(${words.join('|')})(?![\\p{L}\\p{N}])`, 'giu'));
  return (
    <>
      {parts.map((part, i) => {
        const entry = i % 2 ? terms.find((t) => t.term.toLowerCase() === part.toLowerCase()) : undefined;
        return entry ? <Term key={i} entry={entry}>{part}</Term> : part;
      })}
    </>
  );
}

// Renders any JSON value; {hinglish, english} objects follow the language toggle.
export function Value({ v }: { v: Json }) {
  const lang = useAppStore((s) => s.language) === 'Hinglish' ? 'hinglish' : 'english';
  if (v === null) return null;
  if (typeof v !== 'object') return <>{String(v)}</>;
  if (Array.isArray(v))
    return <ul className="list-disc space-y-1 pl-5">{v.map((x, i) => <li key={i}><Value v={x} /></li>)}</ul>;
  if (lang in v) return <Value v={v[lang]} />;
  return (
    <div className="space-y-1">
      {Object.entries(v).map(([k, x]) => (
        <div key={k}><span className="text-slate-400">{label(k)}: </span><Value v={x} /></div>
      ))}
    </div>
  );
}
