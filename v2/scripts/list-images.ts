// Lists every coloring image the site will ask for over the next 12 months,
// for the traditions and regions currently turned on, and marks which ones
// already exist in public/images.
//
//   npx tsx v2/scripts/list-images.ts            -> writes v2/scripts/images-needed.json
//
// Image files are named by month and day only (e.g. may_03.png), so for
// holidays that move each year we use the next time each date comes around.
import { existsSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { getDayContent } from '../src/content';

const TRADITIONS = ['universal', 'christian-catholic', 'hindu'];
const REGIONS = ['us', 'india'];
const MONTHS = ['january','february','march','april','may','june','july','august','september','october','november','december'];
const __dirname = dirname(fileURLToPath(import.meta.url));
const IMAGES_DIR = resolve(__dirname, '..', '..', 'public', 'images');

const today = new Date();
type Img = { file: string; month: number; day: number; year: number; source: string; subject: string; exists: boolean };
const out = new Map<string, Img>();

function add(file: string, month: number, day: number, year: number, source: string, subject: string) {
  if (out.has(file)) return;
  out.set(file, { file, month, day, year, source, subject, exists: existsSync(resolve(IMAGES_DIR, file)) });
}

for (let i = 0; i < 12; i++) {
  const m = ((today.getMonth() + i) % 12) + 1;
  const year = today.getFullYear() + Math.floor((today.getMonth() + i) / 12);
  const days = new Date(year, m, 0).getDate();
  for (let d = 1; d <= days; d++) {
    const base = `${MONTHS[m - 1]}_${String(d).padStart(2, '0')}.png`;
    const u = getDayContent(['universal'], 'us', m, d, year);
    if (u.theme.imageFile) add(u.theme.imageFile, m, d, year, 'universal', u.theme.subject);
    add(base, m, d, year, 'universal', u.theme.subject);
    for (const t of TRADITIONS.slice(1)) {
      const c = getDayContent([t], 'us', m, d, year);
      if (c.theme.subject !== u.theme.subject || c.theme.imageFile) {
        add(c.theme.imageFile ?? `${t}/${base}`, m, d, year, t, c.theme.subject);
      }
    }
    for (const r of REGIONS) {
      const c = getDayContent(['universal'], r, m, d, year);
      if (c.theme.subject !== u.theme.subject) add(`${r}/${base}`, m, d, year, `region:${r}`, c.theme.subject);
    }
  }
}

const list = [...out.values()];
writeFileSync(resolve(__dirname, 'images-needed.json'), JSON.stringify(list, null, 2));
const missing = list.filter(i => !i.exists);
const bySource: Record<string, number> = {};
missing.forEach(i => { bySource[i.source] = (bySource[i.source] || 0) + 1; });
console.log(`${list.length} images in use, ${list.length - missing.length} exist, ${missing.length} missing`);
console.log('missing by source:', bySource);
