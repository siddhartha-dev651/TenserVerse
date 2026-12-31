import { useAppStore } from '../store/useAppStore';
import type { Json, RoadmapLesson } from '../types/content';
import { label, Value } from './papers/richText';

const COLORS: Record<string, string> = { cyan: '#22d3ee', indigo: '#818cf8', orange: '#fb923c', emerald: '#34d399', amber: '#fbbf24', violet: '#a78bfa', rose: '#fb7185' };
const HIDDEN = /^(id|title|name|slug|level|levels|number|order|xp|model3dSlot|scene3dComponent|widget|widgetName|readTime|interactiveWidget|linkedPaperSlug)$/i;
const NO_HEADING = /summary|description|content|body|overview/i;

export default function LessonCard({ lesson, accent, active, onSelect, onPaper }: { lesson: RoadmapLesson; accent: string; active: boolean; onSelect: () => void; onPaper?: () => void }) {
  const { level, language, done, complete } = useAppStore();
  const lang = language.toLowerCase();
  const other = lang === 'hinglish' ? 'english' : 'hinglish';
  // Per-level content under `levels` (as in the papers) follows the level switcher.
  const levels = lesson.data.levels as { [key: string]: Json } | undefined;
  const scoped = levels?.[level.toLowerCase()] as object | undefined;
  const all = Object.entries({ ...lesson.data, ...scoped } as { [key: string]: Json }).filter(([key]) => !HIDDEN.test(key));
  const translated = all.some(([key]) => key.toLowerCase().includes(lang));
  const fields = all.filter(([key]) => !(translated && key.toLowerCase().includes(other)));
  const finished = done.includes(lesson.id);
  return (
    <article id={lesson.id} onClick={onSelect} className={`glass scroll-mt-32 whitespace-pre-line border-l-4 p-5 ${active ? 'ring-1 ring-cyan-400' : ''}`} style={{ borderLeftColor: COLORS[accent] ?? accent }}>
      <h3 className="text-lg font-medium text-white"><button onClick={onSelect} className="text-left">{lesson.title}</button></h3>
      <p className="text-xs text-orange-300">{[lesson.level, lesson.data.readTime].filter(Boolean).map(String).join(', ')}</p>
      {fields.map(([key, value]) => {
        const name = key.replace(/hinglish|english/i, '').replace(/^./, (c) => c.toLowerCase());
        return (
          <div key={key} className="mt-3 max-w-prose leading-relaxed">
            {name && !NO_HEADING.test(name) && <h4 className="text-sm font-bold text-cyan-200">{label(name)}</h4>}
            {/code|snippet/i.test(key) && typeof value === 'string'
              ? <pre className="overflow-x-auto rounded-lg bg-black/40 p-3 text-sm">{value}</pre>
              : <Value v={value} />}
          </div>
        );
      })}
      {onPaper && <button onClick={onPaper} className="chip mr-2 mt-4 border border-white/10">Read linked paper</button>}
      <button disabled={finished} onClick={() => complete(lesson.id, lesson.xp)} className="chip chip-on mt-4 disabled:opacity-50">
        {finished ? 'Completed' : `Mark complete (+${lesson.xp} XP)`}
      </button>
    </article>
  );
}
