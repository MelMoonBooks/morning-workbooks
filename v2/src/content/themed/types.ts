import type { SvgObjectType } from '../../shared/DrawingPrimitives';

export type ThemedTradition = 'christian-catholic' | 'hindu';

// One fully themed day for one tradition. Every part of both pages comes from
// this one theme: pictures, sight-word story, questions, math and quote.
export interface ThemedDay {
  date: string;              // "YYYY-MM-DD" (dates are year-specific: feasts move)
  major?: boolean;           // a big feast/festival: wins on days that alternate traditions
  blurb: string;             // date box, read by a grown-up
  picture: string;           // what the small coloring picture shows
  instruction: string;       // "Color ...!"
  fullTitle: string;         // heading of the big coloring page (Preschool/TK)
  fullPicture: string;       // what the big coloring page shows
  preKLetter: string;        // Preschool/TK letter to trace
  preKWord: string;          // word traced under the big coloring page
  storyTitle: string;
  storyWords: string[];      // names and not-yet-decodable words, shown up front
  story: string[];           // one sentence per line, decodable + her sight words
  questions: string[];       // decodable
  wordProblem: string;       // read with a grown-up
  mathIcon: SvgObjectType;
  tenFrame: number;          // 1st grade: objects in the ten frame
  add: [number, number];     // 1st grade: picture addition
  preKCount: number;         // Preschool/TK: count and circle
  quote: string;             // reading page footer
  quoteRef: string;
}

// Stories, questions and blurbs may say {name}: it becomes the child's name
// (or DEFAULT_STORY_NAME when there is none).
export const DEFAULT_STORY_NAME = 'Asha';
export const withName = (text: string, name: string) =>
  text.replace(/\{name\}/g, name.trim() || DEFAULT_STORY_NAME);

export const themedImage = (tradition: ThemedTradition, date: string, full = false) =>
  `themed/${tradition}/${date}${full ? '-full' : ''}.png`;
