// Fully themed days (Catholic and Hindu): two pages per day where the
// pictures, sight-word story, questions, math and quote share one theme.
import { catholicDays } from './catholic';
import { hinduDays } from './hindu';
import { planPractice } from './sightWords';
import type { ThemedDay, ThemedTradition } from './types';

export * from './types';
export { FIRST_GRADE_WORDS, planPractice } from './sightWords';

const BY_TRADITION: Record<ThemedTradition, Record<string, ThemedDay>> = {
  'christian-catholic': Object.fromEntries(catholicDays.map(d => [d.date, d])),
  'hindu': Object.fromEntries(hinduDays.map(d => [d.date, d])),
};

export const iso = (y: number, m: number, d: number) =>
  `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

export interface ThemedPick { tradition: ThemedTradition; day: ThemedDay }

// The themed day for a date, or null when the selected traditions have no
// themed content for it. With both traditions selected they alternate by
// date, and a major feast or festival wins the day.
export function getThemedDay(traditions: string[], y: number, m: number, d: number): ThemedPick | null {
  const date = iso(y, m, d);
  const options = (['christian-catholic', 'hindu'] as ThemedTradition[])
    .filter(t => traditions.includes(t) && BY_TRADITION[t][date])
    .map(t => ({ tradition: t, day: BY_TRADITION[t][date] }));
  if (!options.length) return null;
  if (options.length === 1) return options[0];
  const major = options.filter(o => o.day.major);
  if (major.length === 1) return major[0];
  const n = Math.round(Date.UTC(y, m - 1, d) / 86400000);
  return options[n % 2];
}

// Sight-word plan across every themed date, following the same day-by-day
// pick the child actually sees.
export function practicePlanFor(traditions: string[], known: string[], newWords: string[] = []) {
  const dates = [...new Set(Object.values(BY_TRADITION).flatMap(t => Object.keys(t)))].sort();
  const days = dates.flatMap(date => {
    const [y, m, d] = date.split('-').map(Number);
    const pick = getThemedDay(traditions, y, m, d);
    return pick ? [{ date, storyText: pick.day.story.join(' ') }] : [];
  });
  return planPractice(days, known, newWords);
}

export const allThemedDays = { catholicDays, hinduDays };
