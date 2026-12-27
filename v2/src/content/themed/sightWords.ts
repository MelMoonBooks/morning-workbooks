// Sight-word practice for the 1st-grade themed pages.
//
// FIRST_GRADE_WORDS is the word list the stories are written with: the only
// sight words a story may use. Update it (or the child's profile on the site,
// then ask Claude to refresh the stories) as new words are learned.
//
// Which words are traced each day is planned by planPractice() below.

export const FIRST_GRADE_WORDS: string[] = [
  "and", "have", "one", "them", "went",
  "are", "here", "our", "then", "were",
  "because", "hurt", "out", "their", "what",
  "by", "jump", "play", "there", "when",
  "come", "little", "put", "these", "which",
  "could", "look", "said", "this", "who",
  "do", "my", "saw", "to", "with",
  "for", "no", "see", "two", "you",
  "from", "now", "she", "upon",
  "go", "of", "that", "want",
  "good", "once", "the", "was",
];

export interface PracticeDay { date: string; storyText: string }

const words = (t: string) => (t.match(/[A-Za-z']+/g) ?? []).map(w => w.toLowerCase());

// Plans which 3 sight words are traced each day, over the days in order.
// Words come only from that day's story (so they can be found and circled),
// and only from the child's known list. A word not yet practiced comes first;
// after that, a word comes back once it has rested 3+ days, so words repeat
// a few days later and again about a week after that. One slot each day goes
// to a review word when one is due.
// newWords: words the parent just added that stories don't use yet. One of
// them takes the third slot every other day (trace only), so it gets
// practiced right away while reviews continue on the days between.
export function planPractice(days: PracticeDay[], known: string[], newWords: string[] = []): Record<string, string[]> {
  const knownSet = new Set(known.map(w => w.toLowerCase()));
  const last: Record<string, number> = {};
  const count: Record<string, number> = {};
  const plan: Record<string, string[]> = {};
  const fresh = newWords.map(w => w.toLowerCase()).filter(Boolean);
  const storyWords = days.map(d => [...new Set(words(d.storyText).filter(w => knownSet.has(w)))]);
  // how many stories from day i onward still use a word (rare words go first)
  const ahead = (w: string, i: number) => storyWords.slice(i).filter(ws => ws.includes(w)).length;
  days.forEach((d, i) => {
    const cands = storyWords[i];
    const gap = (w: string) => (w in last ? i - last[w] : 99);
    const score = (w: string) => {
      if (!count[w]) return 100 - ahead(w, i);               // never practiced: rarest first
      if (gap(w) < 3) return -50 + gap(w);                    // rested too little
      return gap(w) * 4 - count[w] * 6;                       // due for review
    };
    const byScore = [...cands].sort((a, b) => score(b) - score(a));
    const pick: string[] = byScore.slice(0, 2);
    const review = byScore.filter(w => !pick.includes(w) && count[w] && gap(w) >= 3)[0];
    const third = fresh.length && i % 2 === 0 ? fresh[(i / 2) % fresh.length] : (review ?? byScore.find(w => !pick.includes(w)));
    if (third && !pick.includes(third)) pick.push(third);
    pick.forEach(w => { last[w] = i; count[w] = (count[w] ?? 0) + 1; });
    plan[d.date] = pick;
  });
  return plan;
}
