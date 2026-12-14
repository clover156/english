import { VocabPos } from '../types/curriculum';

export interface SavedVocabWord {
  id: string; // normalized lowercase word
  word: string;
  ipa: string;
  pos?: VocabPos;
  meaningVi: string;
  exampleEn: string;
  exampleVi?: string;
  lessonId: string;
  weekNumber: number;
  addedAt: number;
  intervalDays: number;
  nextReviewAt: number;
  reviewCount: number;
  mastered: boolean;
  /** 7-stage SRS ladder: 0 (New) → 1 (1d) → 2 (3d) → 3 (7d) → 4 (14d) → 5 (30d) → 6 (60d / Mastered) */
  stage?: number;
  /** Number of times learner pressed "Again" (Chưa nhớ) */
  lapseCount?: number;
  lastRatedAt?: number;
}

export interface EarnedBadge {
  id: string; // e.g. 'cp-a0', 'cp-a1', 'cp-a2-mid', 'cp-a2', 'cp-b1', 'cp-b2'
  code: string; // e.g. 'CEFR A0'
  titleVi: string;
  titleEn: string;
  weekNumber: number;
  bestScore: number;
  total: number;
  earnedAt: number;
}

const SAVED_WORDS_KEY = 'escapeless-saved-words-v1';
const BADGES_KEY = 'escapeless-badges-v1';

/** Fixed 7-stage SRS spacing intervals in days (stage 1..6) */
export const SRS_STAGE_DAYS = [1, 3, 7, 14, 30, 60] as const;
export const DAILY_SRS_CAP = 15;

export function normalizeWordKey(word: string): string {
  return word.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function readSavedWords(): SavedVocabWord[] {
  try {
    const raw = localStorage.getItem(SAVED_WORDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeSavedWords(words: SavedVocabWord[]): void {
  try {
    localStorage.setItem(SAVED_WORDS_KEY, JSON.stringify(words.slice(0, 1000)));
  } catch {
    // ignore storage errors
  }
}

export function readEarnedBadges(): EarnedBadge[] {
  try {
    const raw = localStorage.getItem(BADGES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeEarnedBadges(badges: EarnedBadge[]): void {
  try {
    localStorage.setItem(BADGES_KEY, JSON.stringify(badges.slice(0, 50)));
  } catch {
    // ignore storage errors
  }
}

export type SrsRating = 'again' | 'hard' | 'good' | 'easy';

/** Resolves 0..6 SRS stage cleanly for both new and legacy saved words */
export function getWordSrsStage(word: SavedVocabWord): number {
  if (typeof word.stage === 'number' && Number.isFinite(word.stage)) {
    return Math.max(0, Math.min(6, Math.round(word.stage)));
  }
  const days = word.intervalDays || 0;
  if (days >= 60) return 6;
  if (days >= 30) return 5;
  if (days >= 14) return 4;
  if (days >= 7) return 3;
  if (days >= 3) return 2;
  if (days >= 1) return 1;
  return word.mastered ? 6 : 0;
}

function getIntervalDaysForStage(stage: number): number {
  if (stage <= 0) return 1;
  const idx = Math.max(0, Math.min(SRS_STAGE_DAYS.length - 1, stage - 1));
  return SRS_STAGE_DAYS[idx];
}

export function getNextIntervalLabel(
  word: SavedVocabWord,
  rating: SrsRating,
  lang: 'vi' | 'en'
): string {
  const stage = getWordSrsStage(word);
  if (rating === 'again') {
    return lang === 'en' ? '10m · reset' : '10p · bậc 0';
  }
  if (rating === 'hard') {
    const days = getIntervalDaysForStage(stage);
    return `${days}d`;
  }
  if (rating === 'good') {
    const nextStage = Math.min(6, stage + 1);
    const days = getIntervalDaysForStage(nextStage);
    return nextStage >= 6 ? (lang === 'en' ? `${days}d · Master` : `${days}d · Thuộc`) : `${days}d`;
  }
  const nextStage = Math.min(6, stage + 2);
  const days = getIntervalDaysForStage(nextStage);
  return nextStage >= 6 ? (lang === 'en' ? `${days}d · Master` : `${days}d · Thuộc`) : `${days}d`;
}

export function applySrsReview(word: SavedVocabWord, rating: SrsRating): SavedVocabWord {
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  const currentStage = getWordSrsStage(word);
  let nextStage = currentStage;
  let nextInterval = word.intervalDays || 0;
  let lapseCount = word.lapseCount || 0;

  if (rating === 'again') {
    nextStage = 0;
    nextInterval = 0;
    lapseCount += 1;
  } else if (rating === 'hard') {
    nextStage = currentStage;
    nextInterval = getIntervalDaysForStage(nextStage);
  } else if (rating === 'good') {
    nextStage = Math.min(6, currentStage + 1);
    nextInterval = getIntervalDaysForStage(nextStage);
  } else {
    nextStage = Math.min(6, currentStage + 2);
    nextInterval = getIntervalDaysForStage(nextStage);
  }

  return {
    ...word,
    stage: nextStage,
    lapseCount,
    lastRatedAt: now,
    intervalDays: nextInterval,
    nextReviewAt: rating === 'again' ? now + 10 * 60 * 1000 : now + nextInterval * dayMs,
    reviewCount: (word.reviewCount || 0) + 1,
    mastered: nextStage >= 6,
  };
}

/** Picks up to `limit` (default 15) due cards sorted by most overdue first */
export function selectDailySrsQueue(
  words: SavedVocabWord[],
  now = Date.now(),
  limit = DAILY_SRS_CAP
): SavedVocabWord[] {
  return words
    .filter((w) => !w.nextReviewAt || w.nextReviewAt <= now)
    .sort((a, b) => (a.nextReviewAt || 0) - (b.nextReviewAt || 0))
    .slice(0, limit);
}

export function mergeSavedWords(
  local: SavedVocabWord[],
  cloud: SavedVocabWord[]
): SavedVocabWord[] {
  const byId = new Map<string, SavedVocabWord>();
  for (const w of cloud) byId.set(w.id, w);
  for (const w of local) {
    const existing = byId.get(w.id);
    if (!existing || (w.reviewCount || 0) > (existing.reviewCount || 0) || w.addedAt > existing.addedAt) {
      byId.set(w.id, w);
    }
  }
  return Array.from(byId.values())
    .sort((a, b) => b.addedAt - a.addedAt)
    .slice(0, 1000);
}

export function mergeBadges(local: EarnedBadge[], cloud: EarnedBadge[]): EarnedBadge[] {
  const byId = new Map<string, EarnedBadge>();
  for (const b of cloud) byId.set(b.id, b);
  for (const b of local) {
    const existing = byId.get(b.id);
    if (!existing || b.bestScore > existing.bestScore) {
      byId.set(b.id, b);
    }
  }
  return Array.from(byId.values())
    .sort((a, b) => a.weekNumber - b.weekNumber)
    .slice(0, 50);
}

export function mergeStudyDays(local: string[], cloud: string[]): string[] {
  return Array.from(new Set([...cloud, ...local])).sort().slice(-1500);
}
