// Question series for the Tafeltrainer. Pure functions: no DOM, no SDK.
//
// A question practises one table: `table × factor`, e.g. 7 × 3 for the table of 7.
// Its item id ('7x3') and skill ('tafel-7') match the keys in schoolwijs.json.

export const TABLES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
export const FACTORS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
export const DEFAULT_TABLES = [2, 3, 4, 5];
export const DEFAULT_COUNT = 10;
export const MIN_COUNT = 5;
export const MAX_COUNT = 30;

export function question(table, factor) {
  return { table, factor, answer: table * factor, item: `${table}x${factor}`, skill: `tafel-${table}` };
}

/** Valid tables (1..10), sorted and unique; the default tables when nothing valid is left. */
export function normalizeTables(tables) {
  if (!Array.isArray(tables)) return [...DEFAULT_TABLES];
  const valid = tables.map(Number).filter((t) => TABLES.includes(t));
  return valid.length ? [...new Set(valid)].sort((a, b) => a - b) : [...DEFAULT_TABLES];
}

/** A whole number of questions within 5..30; the default when it is not a number. */
export function normalizeCount(count) {
  const n = Math.round(Number(count));
  if (count === null || count === undefined || !Number.isFinite(n)) return DEFAULT_COUNT;
  return Math.min(MAX_COUNT, Math.max(MIN_COUNT, n));
}

function shuffle(list, random) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Refill `bag` with a fresh shuffle whose first pick differs from `previous`.
function refill(values, previous, random) {
  const bag = shuffle(values, random);
  const last = bag.length - 1; // bags are used from the end
  if (bag.length > 1 && bag[last] === previous) [bag[0], bag[last]] = [bag[last], bag[0]];
  return bag;
}

/**
 * A series of `count` questions on the chosen tables.
 * - The tables take turns in shuffled rounds, so each table gets an equal share (±1).
 * - Per table the factors come from a shuffled bag of 1..10, so sums only repeat once all ten were asked.
 * - The same sum never comes twice in a row.
 */
export function makeSeries(tables, count, random = Math.random) {
  const chosen = normalizeTables(tables);
  const bags = new Map(chosen.map((t) => [t, []]));
  const lastFactor = new Map();
  const series = [];
  let round = [];
  let lastTable = null;

  while (series.length < count) {
    if (round.length === 0) round = refill(chosen, lastTable, random);
    const table = round.pop();
    let bag = bags.get(table);
    if (bag.length === 0) {
      bag = refill(FACTORS, lastTable === table ? lastFactor.get(table) : null, random);
      bags.set(table, bag);
    }
    const factor = bag.pop();
    series.push(question(table, factor));
    lastTable = table;
    lastFactor.set(table, factor);
  }
  return series;
}

/**
 * The series with `q` back at position `at`, in place of the last question. It stays the same when that is past the
 * end, or when the series has this sum within three questions of it.
 */
export function bringBack(series, q, at) {
  const nearby = series.slice(Math.max(0, at - 3), at + 3);
  if (at >= series.length || nearby.some((other) => other.item === q.item)) return series;
  return [...series.slice(0, at), q, ...series.slice(at, -1)];
}

/** The series with the `hard` items of its tables at every second place, after one new sum. */
export function startWith(series, hard) {
  const tables = new Set(series.map((q) => q.table));
  let started = series;
  let at = 1;
  for (const item of hard) {
    const [table, factor] = item.split('x').map(Number);
    if (!tables.has(table) || !FACTORS.includes(factor)) continue;
    const next = bringBack(started, question(table, factor), at);
    if (next !== started) at += 2;
    started = next;
  }
  return started;
}
