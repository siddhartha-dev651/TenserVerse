export type Level = 'Beginner' | 'Intermediate' | 'Advanced';
export type Language = 'Hinglish' | 'English';
export type LangKey = Lowercase<Language>;
export type Localized = Record<Language, string>;
export type Accent = 'cyan' | 'indigo' | 'orange';
export type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

export interface Lesson { id: string; level: Level; title: string; body: Localized; xp: number }
export interface Track { id: string; order: number; title: string; accent: Accent; model: string; lessons: Lesson[] }
export interface RoadmapLesson { id: string; title: string; level: string; xp: number; data: { [key: string]: Json } }
export interface RoadmapTrack {
  id: string; order: number; title: string; accent: string; model: string;
  description: Json; levelRange: Json; lab?: string; languageDataFile?: string; lessons: RoadmapLesson[];
}

export interface GlossaryRef { term: string; shortDefinition: string; hinglishCue: string }
export interface GlossaryTerm extends GlossaryRef { id: string | number; category: string }
export interface BeginnerText { hook: string; problemBefore: string; coreIdea: string; realWorldUse: string }
export interface IntermediateText { architectureSummary: string; practicalIntuition: string }
export interface Equation { name: string; formula: string; explanation: string }
export interface QuizQuestion {
  id: string | number; question: string; options: string[]; correctIndex: number; explanation: string;
}
export interface Prestige {
  year: number | string; authors: string | string[]; lab: string; venue: string; sourceNote: string;
  whyThisPaperIsLegendary: Json; modernAppsPoweredByIt: Json[];
}
export interface Paper {
  id: string; title: string; slug: string; category: string; level: string;
  readTime: string | number; model3dSlot: string; scene3dComponent: string;
  prestige: Prestige;
  levels: {
    beginner: Record<LangKey, BeginnerText>;
    intermediate: Record<LangKey, IntermediateText> & {
      architectureSteps: Json[]; apiAndVectorLink: Json; keyBenchmarks: Json[];
    };
    advanced: { equations: Equation[]; tradeOffs: Json[]; limitations: Json[]; researchTakeaways: Json[] };
  };
  glossaryTerms: GlossaryRef[];
  quiz: QuizQuestion[];
}

export interface LanguageStage { id: string; name: string; level: string; description: string }
export interface LanguageText { analogy: string; concept: string; proTip: string }
export interface LanguageModule {
  id: string; stageId: string; level: 'beginner' | 'intermediate' | 'advanced';
  library: string; title: string; readTime: string;
  pyodideSupported?: boolean; rustPlaygroundSupported?: boolean; sqlJsSupported?: boolean;
  hinglish: LanguageText; english: LanguageText;
  codeExample: { filename: string; code: string; expectedOutput: string; lineByLine: string[] };
  quiz: { question: string; options: string[]; correctIndex: number; explanation: string };
}
export interface LanguageData {
  id: string; language: 'Python' | 'Rust' | 'SQL' | 'PyTorch'; slug: string; title: string;
  tagline: string; model3dSlot: string; stages: LanguageStage[]; modules: LanguageModule[];
}
export interface ArenaQuestion {
  id: string; topic: string; subtopic: string; difficulty: 'basic' | 'medium' | 'advanced';
  type: 'code-output' | 'bug-hunt' | 'architecture'; question: string; codeSnippet: string;
  options: string[]; correctIndex: number; hinglishHint: string; explanation: string;
}
export interface QuizBank {
  id: string; topic: string; slug: string; title: string; totalQuestions: number; questions: ArenaQuestion[];
}
