import { VocabularyWord } from '../types';

/**
 * SRS Algorithm Logic
 * - Words never tested are always included in the test pool.
 * - Tested words are hidden for a duration based on testedCount.
 * - After the hidden duration, words re-enter the random test pool.
 * - Default intervals: 1, 3, 7, 14 days for 1st, 2nd, 3rd, and 4+ tests.
 */

export const calculateNextReviewDate = (testedCount: number, intervals: number[]): number => {
  const intervalIndex = Math.min(testedCount, intervals.length - 1);
  const days = intervals[intervalIndex];
  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + days);
  // Set to beginning of the day for consistency
  nextDate.setHours(0, 0, 0, 0);
  return nextDate.getTime();
};

export const isReadyForReview = (word: VocabularyWord): boolean => {
  if (word.hiddenUntil === null) return true;
  return Date.now() >= word.hiddenUntil;
};

export const updateWordSRS = (word: VocabularyWord, intervals: number[]): VocabularyWord => {
  const newTestedCount = word.testedCount + 1;
  const nextReviewDate = calculateNextReviewDate(newTestedCount - 1, intervals);

  return {
    ...word,
    testedCount: newTestedCount,
    lastTestedAt: Date.now(),
    hiddenUntil: nextReviewDate,
  };
};
