// src/utils/quizHelpers.ts — Pure helper functions for quiz logic
import type { Word, WordStatus } from '@/types/database';
import { getWordCorrectCount } from '@/services/quizService';
import { updateWordStatus } from '@/services/wordService';

export const QUIZ_POOL_SIZE = 10;
export const PROMOTION_THRESHOLD = 3;

export type QuizDirection = 'source_to_target' | 'target_to_source';

export interface QuizOption {
  wordId: string;
  displayLabel: string;
  correct: boolean;
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function getLabel(w: Word, direction: QuizDirection): string {
  if (direction === 'target_to_source') return w.word;
  return w.word_target || w.translation;
}

export function buildOptions(current: Word, pool: Word[], direction: QuizDirection): QuizOption[] {
  const currentLabel = getLabel(current, direction);
  const distractors = shuffle(
    pool.filter((w) => w.id !== current.id && getLabel(w, direction) !== currentLabel),
  ).slice(0, 3);
  const options: QuizOption[] = [
    { wordId: current.id, displayLabel: currentLabel, correct: true },
    ...distractors.map((w) => ({
      wordId: w.id,
      displayLabel: getLabel(w, direction),
      correct: false,
    })),
  ];
  return shuffle(options);
}

export async function maybePromote(wordId: string, currentStatus: WordStatus): Promise<WordStatus | null> {
  if (currentStatus === 'mastered') return null;
  const count = await getWordCorrectCount(wordId);
  const next: WordStatus = currentStatus === 'new' ? 'learning' : 'mastered';
  if (count >= PROMOTION_THRESHOLD) {
    await updateWordStatus(wordId, next);
    return next;
  }
  return null;
}
