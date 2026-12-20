// Typo-tolerant search shared by the app: accents, case, swapped, missing, extra or wrong letters,
// and common French/English spelling confusions all still find the item.

const plain = (v: string) =>
  v.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/[^a-z0-9]+/g, " ").trim();

/** Plain form with the spellings people mix up reduced to one form ("gatô" = "gâteau"). */
export function fold(v: string): string {
  return plain(v)
    .replace(/ph/g, "f").replace(/qu/g, "k").replace(/ck/g, "k").replace(/c(?=[aou]|\b)/g, "k")
    .replace(/eau/g, "o").replace(/au/g, "o")
    .replace(/y/g, "i").replace(/z/g, "s").replace(/w/g, "v").replace(/h/g, "")
    .replace(/([a-z])\1+/g, "$1")
    .replace(/\b([a-z]{3,}?)(es|s|x)\b/g, "$1");
}

// Damerau-Levenshtein distance (two neighbouring letters swapped count as one typo), stops past max.
function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur.push(v);
      rowMin = Math.min(rowMin, v);
    }
    if (rowMin > max) return max + 1;
    prev2 = prev;
    prev = cur;
  }
  return prev[b.length];
}

// Typos allowed for a typed word of n letters.
const allowed = (n: number) => (n <= 2 ? 0 : n <= 5 ? 1 : 2);

/** How close one typed word is to one word of the text (higher is closer), 0 if not at all. */
function wordScore(q: string, w: string): number {
  if (w === q) return 4;
  if (w.startsWith(q)) return 3;
  if (q.length >= 3 && w.includes(q)) return 2;
  const max = allowed(q.length);
  if (!max) return 0;
  // Very short words: one typo, against a word of about the same length only.
  if (q.length === 3 && w.length > 4) return 0;
  const whole = distance(q, w, max);
  if (whole <= 1) return 3.5; // one typo in a whole word beats a longer word that merely starts alike
  if (whole <= max) return 1.5;
  // A word still being typed: compare with the start of the word.
  if (q.length >= 4 && w.length > q.length && distance(q, w.slice(0, q.length), max) <= max) return 1;
  return 0;
}

export interface SearchIndex { full: string; words: string[]; plainWords: string[]; joined: string }
export const indexText = (text: string): SearchIndex => {
  const full = fold(text);
  return { full, words: full.split(" ").filter(Boolean), plainWords: plain(text).split(" ").filter(Boolean), joined: full.replace(/ /g, "") };
};

const best = (t: string, words: string[]) => {
  let b = 0;
  for (const w of words) { b = Math.max(b, wordScore(t, w)); if (b === 4) break; }
  return b;
};

/** 0 if the query does not match; otherwise higher is better. Every typed word must match. */
export function searchScore(query: string, idx: SearchIndex): number {
  const q = fold(query);
  if (!q) return plain(query) ? 0 : 1;
  const p = plain(query).split(" ");
  const f = q.split(" ");
  // The typed phrase at the start of a word ranks first; then the closest words win ties.
  const phrase = q.length >= Math.ceil(plain(query).length * 0.6) && (" " + idx.full).includes(" " + q) ? 100 : 0;
  let total = 0;
  // Each typed word is compared in both forms, so a typo that breaks a spelling rule still matches.
  for (let k = 0; k < Math.max(p.length, f.length); k++) {
    // The simplified form is only trusted when it keeps most of the word ("zzzz" must not become "s").
    const useF = f[k] && p[k] && f[k].length >= Math.ceil(p[k].length * 0.6);
    const s = Math.max(useF ? best(f[k], idx.words) : 0, p[k] ? best(p[k], idx.plainWords) : 0);
    if (!s) { total = 0; break; }
    total += s;
  }
  if (phrase || total) return phrase + total;
  // Words typed stuck together or split differently ("misao" for "mi sao").
  const glued = q.replace(/ /g, "");
  return glued.length >= 4 && idx.joined.includes(glued) ? 90 : 0;
}
