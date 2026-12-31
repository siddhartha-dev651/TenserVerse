export const LEVELS = ['Beginner', 'Intermediate', 'Advanced'] as const;
export type Level = (typeof LEVELS)[number];

export interface LegacyLesson {
  id: string;
  title: string;
  level: Level;
  body: { Hinglish: string; English: string };
}

export interface LegacyTrack {
  id?: string;
  lessons: LegacyLesson[];
}

export const tracks: LegacyTrack[] = [];
