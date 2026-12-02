import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { classifyError, ERROR_TYPES } from '../js/errors.js';

const type = (a, b, response) => classifyError(a, b, response)?.type;

test('a correct answer has no error', () => {
  assert.equal(classifyError(7, 3, 21), null);
  assert.equal(classifyError(10, 10, 100), null);
});

test('buurtafel: the product of the neighbouring table', () => {
  assert.deepEqual(classifyError(7, 3, 24), { type: 'buurtafel', a: 8, b: 3 });
  assert.deepEqual(classifyError(7, 3, 18), { type: 'buurtafel', a: 6, b: 3 });
});

test('buurtafel: one step further or back in the same table', () => {
  assert.deepEqual(classifyError(7, 3, 28), { type: 'buurtafel', a: 7, b: 4 });
  assert.deepEqual(classifyError(7, 3, 14), { type: 'buurtafel', a: 7, b: 2 });
});

test('buurtafel never uses a factor 0', () => {
  assert.equal(type(1, 4, 0), 'andere');
  assert.equal(type(3, 1, 0), 'andere');
});

test('optelling: added instead of multiplied', () => {
  assert.equal(type(7, 3, 10), 'optelling');
  assert.equal(type(6, 8, 14), 'optelling');
});

test('omgewisseld: the digits of the right answer swapped', () => {
  assert.equal(type(4, 3, 21), 'omgewisseld');
  assert.equal(type(6, 7, 24), 'omgewisseld');
  assert.equal(type(8, 9, 27), 'omgewisseld');
});

test('omgewisseld needs a real swap: no leading zero', () => {
  assert.equal(type(10, 3, 3), 'andere');
});

test('andere: no known pattern', () => {
  assert.equal(type(7, 3, 25), 'andere');
  assert.equal(type(7, 3, NaN), 'andere');
});

test('when several patterns fit, buurtafel wins, then optelling, then omgewisseld', () => {
  assert.equal(type(3, 3, 6), 'buurtafel'); // 2 × 3, but also 3 + 3
  assert.equal(type(6, 9, 45), 'buurtafel'); // 5 × 9, but also 54 swapped
});

test('every wrong answer gets one of the declared error types', () => {
  for (let a = 1; a <= 10; a++) {
    for (let b = 1; b <= 10; b++) {
      for (let response = 0; response <= 120; response++) {
        if (response === a * b) continue;
        assert.ok(ERROR_TYPES.includes(type(a, b, response)), `${a} × ${b}, answer ${response}`);
      }
    }
  }
});

test('the error types match the errorTypes in schoolwijs.json', () => {
  const manifest = JSON.parse(readFileSync(new URL('../schoolwijs.json', import.meta.url), 'utf8'));
  assert.deepEqual(Object.keys(manifest.errorTypes), ERROR_TYPES);
});
