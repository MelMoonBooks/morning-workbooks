// Checks that a word is readable for an early 1st grader at the level of her
// class decodables (Benchmark, Unit 4): short vowels, consonant digraphs
// (sh ch th wh ck ng nk tch qu), blends, double final consonants, silent-e
// (VCe) words, and -s / -es endings. Anything else must be a known sight word
// or a listed "story word" (names, introduced by a grown-up).

const NOT_YET = new Set([
  // look decodable but use a different vowel sound
  "kind", "find", "mind", "wild", "child", "old", "cold", "gold", "hold", "told", "sold", "bold", "fold",
  "most", "post", "both", "roll", "toll", "push", "pull", "full", "bull", "bush", "son", "ton", "won",
  "front", "done", "gone", "none", "love", "glove", "dove", "give", "live", "have", "move", "lose", "whose",
  "into", "onto", "unto", "were", "there", "here", "where", "come", "some", "one", "once",
  "he", "me", "we", "be", "so", "hi",
]);

// Short words her class reads with s sounding like /z/
const ALSO_OK = new Set(["is", "his", "has", "as"]);

export function isDecodable(raw: string): boolean {
  const w = raw.toLowerCase();
  if (w === "a" || w === "i" || ALSO_OK.has(w)) return true;
  if (!/^[a-z]+$/.test(w) || NOT_YET.has(w)) return false;
  if (baseDecodable(w)) return true;
  // -es / -s endings
  if (/(sh|ch|tch|x|ss|zz|z)es$/.test(w) && baseDecodable(w.slice(0, -2))) return true;
  if (w.endsWith("s") && !w.endsWith("ss") && w.length > 2) {
    const stem = w.slice(0, -1);
    return !NOT_YET.has(stem) && baseDecodable(stem);
  }
  return false;
}

function baseDecodable(w: string): boolean {
  if (NOT_YET.has(w)) return false;
  // -ed / -ing suffixes are not taught yet (red, bed, sled, ring, king are fine)
  if (/ed$/.test(w) && /[aeiou]/.test(w.slice(0, -2))) return false;
  if (/ing$/.test(w) && /[aeiou]/.test(w.slice(0, -3))) return false;
  // silent e: vowel + single consonant (or digraph) + e at the end
  let core = w;
  const vce = w.match(/([aeiou])(ch|sh|th|ck|[bcdfghjklmnpqrstvwxz])e$/);
  if (vce && w.length >= 3) core = w.slice(0, -1);
  else if (w.endsWith("e")) return false;
  core = core.replace(/qu/g, "q");
  if (/[aeiou][aeiouwy]/.test(core)) return false;                  // vowel teams, aw/ow/ay/oy
  if (/[aeiou]r/.test(core)) return false;                          // r-controlled
  if (/y/.test(core.slice(1))) return false;                        // y as a vowel
  if (/(gh|ph|kn|wr|mb)/.test(core)) return false;
  if (/c[eiy]/.test(core)) return false;                            // soft c
  if (!/[aeiou]/.test(core)) return false;
  return true;
}

export function tokenize(text: string): string[] {
  return (text.match(/[A-Za-z']+/g) ?? []).map(t => t.replace(/'s$/, "").replace(/'/g, ""));
}

// Returns the words in `text` that are neither decodable, sight words, nor story words.
export function problemWords(text: string, sightWords: string[], storyWords: string[]): string[] {
  const sight = new Set(sightWords.map(s => s.toLowerCase()));
  const story = new Set(storyWords.flatMap(s => tokenize(s)).map(s => s.toLowerCase()));
  return tokenize(text).filter(t => {
    const l = t.toLowerCase();
    return !(sight.has(l) || story.has(l) || isDecodable(l));
  });
}
