import { useState } from 'react';
import { LEVELS, allQuestions, roadmap } from '../data';
import { useAppStore } from '../store/useAppStore';

export default function Sidebar({ onNavigate }: { onNavigate: () => void }) {
  const { trackId, level, done, arena, set } = useAppStore();
  const [drawer, setDrawer] = useState(false);
  const [mini, setMini] = useState(false);
  const hide = mini ? 'lg:hidden' : '';
  const openLesson = (id: string, name: string) => {
    const match = LEVELS.find((x) => x.toLowerCase() === name.toLowerCase());
    set({ query: '', arena: false, lessonId: id, ...(match && { level: match }) });
    onNavigate();
    setDrawer(false);
    setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 80);
  };
  return (
    <>
      <button onClick={() => setDrawer(true)} className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-4 z-30 rounded-full border border-cyan-400/50 bg-slate-900 px-4 py-2 text-sm text-cyan-200 lg:hidden">Roadmap</button>
      {drawer && <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setDrawer(false)} />}
      <nav aria-label="Roadmap" className={`fixed inset-y-0 left-0 z-40 w-72 shrink-0 overflow-y-auto border-r border-white/10 bg-slate-950 p-3 pt-[calc(0.75rem+env(safe-area-inset-top))] transition-transform lg:visible lg:sticky lg:bottom-auto lg:top-32 lg:z-0 lg:max-h-[calc(100vh-9rem)] lg:translate-x-0 lg:rounded-2xl lg:border lg:pt-3 ${drawer ? 'translate-x-0' : 'invisible -translate-x-full'} ${mini ? 'lg:w-16' : 'lg:w-64'}`}>
        <button onClick={() => setMini(!mini)} aria-expanded={!mini} aria-label={mini ? 'Expand roadmap' : 'Collapse roadmap'} className="chip mb-2 hidden lg:block">{mini ? '»' : '« Collapse'}</button>
        <button onClick={() => { set({ arena: true, query: '' }); setDrawer(false); }} className={`chip mb-2 w-full border border-orange-400/40 text-left ${arena ? 'chip-on' : ''}`}>
          <span className={hide}>Practice Arena ({allQuestions.length} Qs)</span>{mini && <span className="hidden lg:inline">Qs</span>}
        </button>
        <ol className="space-y-1">
          {roadmap.map((t) => (
            <li key={t.id}>
              <button title={t.title} aria-current={t.id === trackId ? 'page' : undefined}
                onClick={() => { set({ trackId: t.id, query: '', arena: false, lessonId: '' }); onNavigate(); if (!t.lessons.length) setDrawer(false); }}
                className={`chip flex w-full gap-2 text-left ${t.id === trackId ? 'chip-on' : ''}`}>
                <span>{t.order}</span><span className={hide}>{t.title}</span>
              </button>
              {t.id === trackId && (
                <ul className={`ml-4 border-l border-cyan-400/30 pl-2 ${hide}`}>
                  {t.lessons.map((l) => (
                    <li key={l.id}>
                      <button onClick={() => openLesson(l.id, l.level)}
                        className={`chip w-full text-left ${l.level === level ? 'text-cyan-200' : ''}`}>
                        {l.title}{done.includes(l.id) && ' ✓'}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
