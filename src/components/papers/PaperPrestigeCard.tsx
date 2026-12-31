import type { Paper } from '../../types/content';
import { Value } from './richText';

export default function PaperPrestigeCard({ paper, onOpen }: { paper: Paper; onOpen?: () => void }) {
  const p = paper.prestige;
  return (
    <article className="glass border-orange-400/40 p-5 shadow-[0_0_30px_#fb923c1f]">
      <p className="text-sm text-orange-300">{p.year}, {p.lab}, {p.venue}</p>
      <h3 className="mt-1 text-xl font-bold text-white">{paper.title}</h3>
      <p className="text-sm text-slate-400">{([] as string[]).concat(p.authors).join(', ')}</p>
      <p className="text-sm text-slate-400">
        {paper.category}, {paper.level}, {typeof paper.readTime === 'number' ? `${paper.readTime} min` : paper.readTime}
      </p>
      <div className="my-3"><Value v={p.whyThisPaperIsLegendary} /></div>
      <p className="text-cyan-200">Powers today:</p>
      <Value v={p.modernAppsPoweredByIt} />
      <p className="mt-3 text-xs text-slate-500">{p.sourceNote}</p>
      {onOpen && <button onClick={onOpen} className="chip chip-on mt-3">Read paper</button>}
    </article>
  );
}
