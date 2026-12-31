import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Language, Level } from '../types/content';

export const dayKey = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toLocaleDateString('en-CA'); // local YYYY-MM-DD
};

interface AppState {
  level: Level; language: Language; trackId: string; query: string;
  lessonId: string; arena: boolean;
  done: string[]; xp: number; streak: number; lastDay: string;
  set: (patch: Partial<Pick<AppState, 'level' | 'language' | 'trackId' | 'query' | 'lessonId' | 'arena'>>) => void;
  complete: (id: string, xp: number) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      level: 'Beginner', language: 'Hinglish', trackId: 't1', query: '', lessonId: '', arena: false,
      done: [], xp: 0, streak: 0, lastDay: '',
      set: (patch) => set(patch),
      complete: (id, xp) => set((s) => s.done.includes(id) ? s : {
        done: [...s.done, id],
        xp: s.xp + xp,
        streak: s.lastDay === dayKey() ? s.streak : s.lastDay === dayKey(-1) ? s.streak + 1 : 1,
        lastDay: dayKey(),
      }),
    }),
    { name: 'tensorverse', partialize: ({ query, arena, ...rest }) => rest },
  ),
);
