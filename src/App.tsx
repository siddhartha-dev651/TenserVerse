import { lazy, Suspense, useEffect, useState } from 'react';
import Header from './components/Header';
import LessonCard from './components/LessonCard';
import LanguageHub from './components/languages/LanguageHub';
import PracticeArena from './components/quiz/PracticeArena';
import { pickLab } from './scenes3d/pickLab';
import PaperPrestigeCard from './components/papers/PaperPrestigeCard';
import PaperReader from './components/papers/PaperReader';
import { Term, Value } from './components/papers/richText';
import Sidebar from './components/Sidebar';
import AgentLoopSimulator from './components/simulators/AgentLoopSimulator';
import ApiSimulator from './components/simulators/ApiSimulator';
import RagSimulator from './components/simulators/RagSimulator';
import RlGridSimulator from './components/simulators/RlGridSimulator';
import { glossary, languages, papers, roadmap } from './data';
import { useAppStore } from './store/useAppStore';

const Scene3DSwitcher = lazy(() => import('./scenes3d/Scene3DSwitcher'));
const simulators: Record<string, (() => JSX.Element)[]> = {
  t2: [ApiSimulator],
  t4: [RagSimulator, AgentLoopSimulator, RlGridSimulator],
};

export default function App() {
  const { level, trackId, query, lessonId, arena, set } = useAppStore();
  const [openId, setOpenId] = useState<string>();
  useEffect(() => setOpenId(undefined), [trackId, query, arena]);

  const track = roadmap.find((t) => t.id === trackId) ?? roadmap[0];
  const q = query.trim().toLowerCase();
  const match = (...text: string[]) => text.join(' ').toLowerCase().includes(q);
  const paper = papers.find((p) => p.id === openId);
  const atLevel = track?.lessons.filter((l) => l.level.toLowerCase() === level.toLowerCase()) ?? [];
  // The level filters when the track has lessons at that level; otherwise all of them show.
  const lessons = q
    ? roadmap.flatMap((t) => t.lessons).filter((l) => match(l.title, JSON.stringify(l.data)))
    : atLevel.length ? atLevel : track?.lessons ?? [];
  const shownPapers = q
    ? papers.filter((p) => match(p.title, p.category, String(p.prestige.authors)))
    : track?.order === 6 ? papers : [];
  const terms = q ? glossary.filter((g) => match(g.term, g.category, g.shortDefinition)) : [];
  const hub = q ? undefined : languages[track?.languageDataFile ?? ''];
  const active = lessons.find((l) => l.id === lessonId) ?? lessons[0];
  const widget = paper ? paper.scene3dComponent : hub ? track?.lab : pickLab(active, track);
  const slot = paper?.model3dSlot?.trim() || track?.model?.trim() || hub?.model3dSlot?.trim() || '';

  return (
    <div className="mx-auto max-w-screen-2xl">
      <Header />
      <div className="flex items-start gap-4 p-2">
        <Sidebar onNavigate={() => setOpenId(undefined)} />
        <div className={`grid min-w-0 flex-1 items-start gap-4 pb-16 lg:pb-0 ${arena ? '' : 'xl:grid-cols-[minmax(0,1fr)_460px]'}`}>
        <main className="min-w-0 space-y-4">
          {arena ? <PracticeArena /> : paper ? <PaperReader key={paper.id} paper={paper} onBack={() => setOpenId(undefined)} /> : (
            <>
              <h2 className="text-2xl font-bold text-white">{q ? 'Search results' : track?.title}</h2>
              {!q && track && (
                <div className="max-w-prose text-slate-300">
                  <Value v={track.description} />
                  {track.levelRange ? <div className="mt-1 text-sm text-orange-300">Level: <Value v={track.levelRange} /></div> : null}
                </div>
              )}
              {hub && <LanguageHub key={hub.slug} data={hub} />}
              {lessons.map((l) => {
                const linked = papers.find((p) => p.slug === l.data.linkedPaperSlug);
                return <LessonCard key={l.id} lesson={l} accent={track?.accent ?? 'cyan'} active={l.id === active?.id}
                  onSelect={() => set({ lessonId: l.id })} onPaper={linked && (() => setOpenId(linked.id))} />;
              })}
              {!q && simulators[trackId]?.map((Sim) => <Sim key={Sim.name} />)}
              {shownPapers.map((p) => <PaperPrestigeCard key={p.id} paper={p} onOpen={() => setOpenId(p.id)} />)}
              {terms.length > 0 && <p className="flex flex-wrap gap-3">{terms.map((t) => <Term key={t.id} entry={t} />)}</p>}
              {q && !lessons.length && !shownPapers.length && !terms.length && <p>No matches. Try a shorter word.</p>}
            </>
          )}
        </main>
        {!arena && <aside className={`min-w-0 xl:sticky xl:top-32 xl:order-last ${hub ? '' : 'order-first'}`}>
          <Suspense fallback={<div className="glass h-[460px] animate-pulse" />}>
            <Scene3DSwitcher key={`${track?.id ?? ''}-${paper?.id ?? ''}-${widget ?? ''}-${slot}`} widgetName={widget} model3dSlot={slot} />
          </Suspense>
        </aside>}
        </div>
      </div>
    </div>
  );
}
