// Checks every themed story and question: each word must be a sight word from
// the list, a decodable word, or a listed story word. Run:
//   npx -y tsx v2/scripts/check-stories.ts
import { catholicDays } from '../src/content/themed/catholic';
import { hinduDays } from '../src/content/themed/hindu';
import { problemWords, tokenize } from '../src/content/themed/decodable';
import { FIRST_GRADE_WORDS } from '../src/content/themed/sightWords';
import { withName } from '../src/content/themed/types';

let bad = 0;
const sight = new Set(FIRST_GRADE_WORDS);
for (const [name, days] of [['catholic', catholicDays], ['hindu', hinduDays]] as const) {
  for (const d of days) {
    const text = withName([d.storyTitle, ...d.story, ...d.questions].join(' '), 'Asha');
    const probs = [...new Set(problemWords(text, FIRST_GRADE_WORDS, [...d.storyWords, 'Asha']))];
    const used = [...new Set(tokenize(d.story.join(' ')).map(w => w.toLowerCase()).filter(w => sight.has(w)))];
    if (probs.length) { bad++; console.log(`${name} ${d.date}: ${probs.join(', ')}`); }
    if (used.length < 3) { bad++; console.log(`${name} ${d.date}: only ${used.length} sight words (${used.join(', ')})`); }
  }
}
console.log(bad ? `${bad} problems` : 'all stories pass');
process.exit(bad ? 1 : 0);
