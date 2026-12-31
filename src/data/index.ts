import type { GlossaryTerm, Json, LanguageData, Level, Paper, QuizBank, RoadmapTrack } from '../types/content';
import glossaryJson from './glossary.json';
import tracksJson from './tracks.json';

export const LEVELS: Level[] = ['Beginner', 'Intermediate', 'Advanced'];
const values = <T>(files: Record<string, { default: T }>) => Object.values(files).map((m) => m.default);

export const papers = values(import.meta.glob<{ default: Paper }>('./papers/*.json', { eager: true }))
  .filter((p) => p?.levels && p.prestige)
  .sort((a, b) => Number(a.prestige.year) - Number(b.prestige.year));
export const languages: Record<string, LanguageData> = Object.fromEntries(
  values(import.meta.glob<{ default: LanguageData }>('./languages/*.json', { eager: true })).map((l) => [l.slug, l]));
export const quizBanks = values(import.meta.glob<{ default: QuizBank }>('./quizzes/*.json', { eager: true }));
const seen = new Set<string>();
export const allQuestions = quizBanks.flatMap((bank) => bank.questions.map((q) => {
  const id = seen.has(q.id) ? `${bank.slug}:${q.id}` : q.id; // ids must be unique across banks
  seen.add(id);
  return { ...q, id, topic: bank.topic };
}));
export const glossary = glossaryJson as unknown as GlossaryTerm[];

type Obj = { [key: string]: Json };
const raw = tracksJson as unknown as { platformName: string; tagline: string; tracks: Obj[] };
export const { platformName, tagline } = raw;
const text = (v: Json | undefined): string =>
  typeof v === 'string' || typeof v === 'number' ? String(v)
    : v && typeof v === 'object' && !Array.isArray(v) ? text(v.english) : '';

export const roadmap: RoadmapTrack[] = raw.tracks.map((t, i) => ({
  id: `t${i + 1}`, order: i + 1,
  title: text(t.title) || text(t.name) || `Track ${i + 1}`,
  accent: text(t.accentColor) || 'cyan',
  model: text(t.model3dSlot),
  description: t.description ?? '', levelRange: t.levelRange ?? '',
  languageDataFile: text(t.languageDataFile) || undefined,
  lab: JSON.stringify(t).match(/"(VectorSpace3D|NeuralNet3D|AttentionBeams3D|RenderPipeline3D)"/)?.[1],
  lessons: (Array.isArray(t.lessons) ? (t.lessons as Obj[]) : []).map((data, n) => ({
    data, id: text(data.id) || `t${i + 1}-${n}`, title: text(data.title) || `Lesson ${n + 1}`,
    level: text(data.level), xp: Number(data.xp) || 10,
  })),
}));
