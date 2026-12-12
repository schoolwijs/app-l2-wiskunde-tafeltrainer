import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXERCISE } from './exercise.mjs';

const item = (id) => EXERCISE.itemFromId(id);

test('a correct answer is correct, also with spaces around it', () => {
  assert.equal(EXERCISE.assess(item('t2-7-3-0'), '21').correct, true);
  assert.equal(EXERCISE.assess(item('t2-7-3-0'), ' 21 ').correct, true);
});

test('only level 1 explains a correct answer, and only the first 2 times', () => {
  assert.equal(EXERCISE.assess(item('t1-7-3-0'), '21').read, 'first');
  assert.equal(EXERCISE.assess(item('t2-7-3-0'), '21').read, false);
});

test('a wrong answer has an error type, a tip and an explanation', () => {
  const verdict = EXERCISE.assess(item('t2-7-3-0'), '24');
  assert.equal(verdict.correct, false);
  assert.equal(verdict.errorType, 'buurtafel');
  assert.ok(verdict.hint && verdict.explanation);
});

test('something that is no number is a wrong answer of type andere', () => {
  for (const response of ['', 'abc', '2,5']) {
    const verdict = EXERCISE.assess(item('t2-7-3-0'), response);
    assert.equal(verdict.correct, false, response);
    assert.equal(verdict.errorType, 'andere', response);
  }
});

test('the other way around counts the same: 3 × 7 is 21', () => {
  assert.equal(EXERCISE.assess(item('t3-7-3-1'), '21').correct, true);
  assert.equal(EXERCISE.assess(item('t3-7-3-1'), '24').errorType, 'buurtafel');
});
