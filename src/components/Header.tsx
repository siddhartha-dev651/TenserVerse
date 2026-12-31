import { LEVELS, platformName, tagline, allQuestions } from '../data';
import { dayKey, useAppStore } from '../store/useAppStore';
import type { Language } from '../types/content';

export default function Header() {
  const { level, language, query, xp, streak, lastDay, set } = useAppStore();
  const liveStreak = lastDay >= dayKey(-1) ? streak : 0;
  return (
    <header className="glass sticky top-[env(safe-area-inset-top)] z-10 m-2 space-y-3 p-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="mr-auto"><h1 className="text-xl font-bold text-white">{platformName}</h1><p className="text-xs text-slate-400 lg:max-w-[13rem]">{tagline}</p></div>
        <span className="text-sm text-orange-300">{xp} XP, {liveStreak}-day streak</span>
        <button onClick={() => set({ arena: true, query: '' })} className="chip chip-on">Practice Arena ({allQuestions.length} Qs)</button>
        <input type="search" value={query} onChange={(e) => set({ query: e.target.value, arena: false })}
          placeholder="Search lessons and papers" aria-label="Search"
          className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-1.5 text-sm outline-none focus:border-cyan-400 sm:w-48" />
        <div role="group" aria-label="Level" className="flex">
          {LEVELS.map((l) => (
            <button key={l} aria-pressed={l === level} onClick={() => set({ level: l })}
              className={`chip ${l === level ? 'chip-on' : ''}`}>{l}</button>
          ))}
        </div>
        <div role="group" aria-label="Language" className="flex">
          {(['Hinglish', 'English'] as Language[]).map((l) => (
            <button key={l} aria-pressed={l === language} onClick={() => set({ language: l })}
              className={`chip ${l === language ? 'chip-on' : ''}`}>{l}</button>
          ))}
        </div>
      </div>
    </header>
  );
}
