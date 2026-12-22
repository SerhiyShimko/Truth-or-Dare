// Перевірка здогадок: точне слово або очевидна граматична форма (інший відмінок, число).
// Синоніми та «схожі» слова не зараховуються — спірне вирішують гравці вручну.

const STOP = new Set([
  'з',
  'із',
  'зі',
  'у',
  'в',
  'на',
  'для',
  'до',
  'від',
  'і',
  'й',
  'та',
  'що',
  'без',
  'про',
  'за',
  'по',
]);

const ENDINGS = [
  'ями',
  'ами',
  'ові',
  'еві',
  'ого',
  'ому',
  'ими',
  'ою',
  'ею',
  'єю',
  'ам',
  'ям',
  'ах',
  'ях',
  'ів',
  'їв',
  'ей',
  'ій',
  'ий',
  'ої',
  'ом',
  'ем',
  'єм',
  'им',
  'их',
  'а',
  'я',
  'о',
  'е',
  'є',
  'у',
  'ю',
  'і',
  'и',
  'ї',
  'ь',
  'й',
];

export function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[’'ʼ`]/g, '')
    .replace(/ё/g, 'е')
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokens(text: string) {
  return normalize(text)
    .split(/[\s-]+/)
    .filter((t) => t && !STOP.has(t));
}

export function stem(token: string) {
  for (const e of ENDINGS) {
    if (token.endsWith(e) && token.length - e.length >= 3) return token.slice(0, -e.length);
  }
  return token;
}

const ALTERNATING = new Set(['і', 'о', 'е']);

// Чергування голосних у корені: кіт — кота, піч — печі.
function sameStem(a: string, b: string) {
  if (a === b) return true;
  if (a.length !== b.length || a.length < 3) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] === b[i]) continue;
    if (!ALTERNATING.has(a[i]) || !ALTERNATING.has(b[i])) return false;
    diff++;
  }
  return diff === 1;
}

function sameToken(a: string, b: string) {
  return a === b || sameStem(stem(a), stem(b));
}

// Чи відповідає здогадка секретному слову (або словосполученню).
export function isMatch(guess: string, secret: string) {
  const g = tokens(guess);
  const s = tokens(secret);
  if (!g.length || g.length !== s.length) return false;
  const free = [...g];
  return s.every((t) => {
    const i = free.findIndex((x) => sameToken(x, t));
    if (i < 0) return false;
    free.splice(i, 1);
    return true;
  });
}

// Для кожної здогадки — індекс вгаданого слова. Одне слово зараховується команді лише раз.
export function autoMatches(guesses: string[], secrets: string[]) {
  const taken = new Set<number>();
  return guesses.map((guess) => {
    if (!normalize(guess)) return null;
    const i = secrets.findIndex((s, idx) => !taken.has(idx) && isMatch(guess, s));
    if (i < 0) return null;
    taken.add(i);
    return i;
  });
}
