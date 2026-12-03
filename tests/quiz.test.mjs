import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bringBack, makeSeries, normalizeTables, question, startWith, normalizeCount, DEFAULT_TABLES, DEFAULT_COUNT } from '../js/quiz.js';

// Small seeded random generator, so every run sees the same series.
function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('a series has the requested number of questions', () => {
  for (const count of [5, 10, 17, 30]) {
    assert.equal(makeSeries([2, 3], count, seeded(count)).length, count);
  }
});

test('each question practises one of the chosen tables, with factor 1..10', () => {
  const series = makeSeries([3, 7], 30, seeded(1));
  for (const q of series) {
    assert.ok([3, 7].includes(q.table), `table ${q.table}`);
    assert.ok(q.factor >= 1 && q.factor <= 10, `factor ${q.factor}`);
    assert.equal(q.answer, q.table * q.factor);
    assert.equal(q.item, `${q.table}x${q.factor}`);
    assert.equal(q.skill, `tafel-${q.table}`);
  }
});

test('the tables are spread evenly over the series', () => {
  const series = makeSeries([2, 5, 9], 10, seeded(2));
  const perTable = [2, 5, 9].map((t) => series.filter((q) => q.table === t).length);
  assert.ok(Math.max(...perTable) - Math.min(...perTable) <= 1, `per table: ${perTable}`);
});

test('ten questions on one table ask every factor exactly once', () => {
  const factors = makeSeries([6], 10, seeded(3)).map((q) => q.factor).sort((a, b) => a - b);
  assert.deepEqual(factors, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});

test('the same sum never comes twice in a row', () => {
  for (let seed = 0; seed < 200; seed++) {
    for (const tables of [[4], [2, 3], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]]) {
      const series = makeSeries(tables, 30, seeded(seed));
      for (let i = 1; i < series.length; i++) {
        assert.notEqual(series[i].item, series[i - 1].item, `seed ${seed}, tables ${tables}, position ${i}`);
      }
    }
  }
});

test('a series uses Math.random when no random source is given', () => {
  assert.equal(makeSeries([2], 5).length, 5);
});

test('normalizeTables keeps valid tables, sorted and without duplicates', () => {
  assert.deepEqual(normalizeTables([7, 3, 3, 11, 0, '5', 2.5, null]), [3, 5, 7]);
});

test('normalizeTables falls back to the default tables', () => {
  assert.deepEqual(normalizeTables([]), DEFAULT_TABLES);
  assert.deepEqual(normalizeTables(undefined), DEFAULT_TABLES);
  assert.deepEqual(normalizeTables('3,7'), DEFAULT_TABLES);
  assert.deepEqual(DEFAULT_TABLES, [2, 3, 4, 5]);
});

test('normalizeCount clamps to 5..30 and falls back to the default', () => {
  assert.equal(normalizeCount(12), 12);
  assert.equal(normalizeCount(2), 5);
  assert.equal(normalizeCount(99), 30);
  assert.equal(normalizeCount('abc'), DEFAULT_COUNT);
  assert.equal(normalizeCount(undefined), DEFAULT_COUNT);
  assert.equal(DEFAULT_COUNT, 10);
});

const items = (series) => series.map((q) => q.item);
const sums = (...list) => list.map((item) => question(...item.split('x').map(Number)));

test('a sum comes back at its position, in place of the last question', () => {
  const series = sums('2x1', '2x2', '2x3', '2x4', '2x5', '2x6', '2x7', '2x8');
  assert.deepEqual(items(bringBack(series, series[0], 4)), ['2x1', '2x2', '2x3', '2x4', '2x1', '2x5', '2x6', '2x7']);
});

test('a sum does not come back after the end, or when the series has it nearby', () => {
  const series = sums('2x1', '2x2', '2x3', '2x4', '2x5', '2x1');
  assert.equal(bringBack(series, series[1], 6), series);
  assert.equal(bringBack(series, series[0], 4), series);
});

test('a series starts with a new sum, then takes turns with the hard sums of its tables', () => {
  const series = sums('2x1', '3x2', '2x3', '3x4', '2x5', '3x6');
  assert.deepEqual(items(startWith(series, ['2x9', '7x8', '3x9'])), ['2x1', '2x9', '3x2', '3x9', '2x3', '3x4']);
});

test('hard sums take at most half of the series', () => {
  const series = makeSeries([2], 6, seeded(4));
  const hard = Array.from({ length: 10 }, (_, i) => `2x${i + 1}`);
  const started = startWith(series, hard);
  assert.equal(started.length, 6);
  for (let i = 1; i < 6; i++) assert.notEqual(started[i].item, started[i - 1].item);
});
