// Generates missing coloring images with OpenAI's image API.
//
//   node v2/scripts/generate-images.mjs --month 12 [--limit 5] [--only file1,file2] [--force]
//
// Reads v2/scripts/images-needed.json (made by list-images.ts), skips images
// that already exist unless --force, and writes PNGs into public/images.
// The API key is supplied by the environment's network proxy, so
// OPENAI_API_KEY can be any placeholder here.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const here = dirname(fileURLToPath(import.meta.url));
const IMAGES_DIR = resolve(here, '..', '..', 'public', 'images');
const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : undefined; };
const month = opt('month') ? Number(opt('month')) : undefined;
const limit = opt('limit') ? Number(opt('limit')) : Infinity;
const only = opt('only')?.split(',');
const force = args.includes('--force');
// --custom "path/file.png=subject" (repeatable) makes one-off images outside the list
// --list file.json reads a list of { file, subject, size? } instead (e.g. themed-images.json)
const custom = args.flatMap((a, i) => a === '--custom' ? [args[i + 1]] : [])
  .map(c => { const [file, ...rest] = c.split('='); return { file, subject: rest.join('='), month: 0 }; });
const SIZE = opt('size') || '1024x1024';
const MODEL = opt('model') || 'gpt-image-2';
const QUALITY = opt('quality') || 'medium';

const RELIGIOUS = /\b(Mary|Jesus|Joseph|Saint|angel|nativity|manger|shepherd|Holy|bishop|nun|friar|monk|Noah|David|Jonah|Zacchaeus|Samaritan|Ganesha|Krishna|Rama|Sita|Hanuman|Durga|Lakshmi|Saraswati|Shiva|Parvati|Nandi|Vishnu|Vamana|Kurma|Matsya|Narasimha|Prahlad|Dhruva|Andal|Ayyappa|Murugan|Kartikeya|Arjuna|Nachiketa|Shabari|Sudama|Kaliya|Ganga|Buddha|guru|sage|wise men|tomb|Gabriel|Lady|God|temple)\b/i;

function prompt(subject) {
  return [
    `A simple black and white coloring book page for a young child (ages 3 to 6) showing ${subject}.`,
    'Thick, clean, smooth black outlines on a pure white background.',
    'No shading, no gray tones, no color, no hatching, no text, letters or numbers.',
    'Friendly, cute, gentle style with large simple shapes that are easy to color, and plenty of white space.',
    'The whole subject is centered and fits inside the picture with a margin; no border or frame.',
    RELIGIOUS.test(subject) ? 'Depict any religious figure respectfully and in a traditional, recognizable way, suitable for young children.' : '',
  ].filter(Boolean).join(' ');
}

const listFile = opt('list');
const list = (custom.length ? custom : JSON.parse(readFileSync(listFile ? resolve(listFile) : resolve(here, 'images-needed.json'), 'utf8')))
  .filter(i => (only ? only.includes(i.file) : true))
  .filter(i => (month && !custom.length ? i.month === month : true))
  .filter(i => force || !existsSync(resolve(IMAGES_DIR, i.file)))
  .slice(0, limit);

console.log(`Generating ${list.length} image(s) with ${MODEL} (${QUALITY})`);
let done = 0, failed = [];
async function one(img) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch('https://api.openai.com/v1/images/generations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.OPENAI_API_KEY || 'sk-proxy-placeholder'}` },
        body: JSON.stringify({ model: MODEL, prompt: prompt(img.subject), size: img.size || SIZE, quality: QUALITY, n: 1 }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(`${res.status} ${body.error?.message || JSON.stringify(body).slice(0, 200)}`);
      const out = resolve(IMAGES_DIR, img.file);
      mkdirSync(dirname(out), { recursive: true });
      writeFileSync(out, Buffer.from(body.data[0].b64_json, 'base64'));
      console.log(`  ✓ ${img.file} — ${img.subject} (${++done}/${list.length})`);
      return;
    } catch (e) {
      console.log(`  … ${img.file} attempt ${attempt} failed: ${e.message}`);
      if (/40[013]/.test(e.message)) break;
      await new Promise(r => setTimeout(r, 4000 * attempt));
    }
  }
  failed.push(img.file);
}
// A few at a time to stay under rate limits
const queue = [...list];
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await one(queue.shift()); }));
console.log(`Done: ${done} made, ${failed.length} failed${failed.length ? ': ' + failed.join(', ') : ''}`);
