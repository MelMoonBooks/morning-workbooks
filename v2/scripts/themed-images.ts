// Lists the pictures the themed days need (a small picture for page 1 and a
// full-page coloring picture) into v2/scripts/themed-images.json. Then:
//   NODE_USE_ENV_PROXY=1 OPENAI_API_KEY=proxy-injected node v2/scripts/generate-images.mjs --list v2/scripts/themed-images.json
import { writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { allThemedDays, themedImage } from '../src/content/themed';

const here = dirname(fileURLToPath(import.meta.url));
const items = ([['christian-catholic', allThemedDays.catholicDays], ['hindu', allThemedDays.hinduDays]] as const)
  .flatMap(([trad, days]) => days.flatMap(d => [
    { file: themedImage(trad, d.date), subject: d.picture, size: '1024x1024' },
    { file: themedImage(trad, d.date, true), subject: `${d.fullPicture}. A full-page scene that fills a tall portrait page`, size: '1024x1536' },
  ]));
writeFileSync(resolve(here, 'themed-images.json'), JSON.stringify(items, null, 1));
console.log(`${items.length} pictures listed`);
