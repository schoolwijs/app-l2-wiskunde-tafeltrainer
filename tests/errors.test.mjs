import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classifyError } from './exercise.mjs';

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

test('andere: no known pattern, also for something that is no number', () => {
  assert.equal(type(7, 3, 25), 'andere');
  assert.equal(type(7, 3, NaN), 'andere');
});

test('when several patterns fit, buurtafel wins, then optelling, then omgewisseld', () => {
  assert.equal(type(3, 3, 6), 'buurtafel'); // 2 × 3, but also 3 + 3
  assert.equal(type(6, 9, 45), 'buurtafel'); // 5 × 9, but also 54 swapped
});
