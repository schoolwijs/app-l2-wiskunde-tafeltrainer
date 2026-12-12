import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXERCISE, classifyError, wrongChoices } from './exercise.mjs';

const everyItem = function* () {
  for (const level of [1, 2, 3]) for (let table = 1; table <= 10; table++) for (let factor = 1; factor <= 10; factor++) {
    for (const flip of level === 3 ? [0, 1] : [0]) yield `t${level}-${table}-${factor}-${flip}`;
  }
};

test('an item comes back from its id, with the table as skill and the product as answer', () => {
  const item = EXERCISE.itemFromId('t2-7-3-0');
  assert.deepEqual(item, { id: 't2-7-3-0', skill: 'tafel-7', level: 2, a: 7, b: 3, correct: '21' });
});

test('at level 3 the sum can be the other way around: 3 × 7 for the table of 7', () => {
  const item = EXERCISE.itemFromId('t3-7-3-1');
  assert.equal(`${item.a} × ${item.b}`, '3 × 7');
  assert.equal(item.skill, 'tafel-7');
  assert.equal(item.correct, '21');
});

test('an id that is not valid gives no item', () => {
  for (const id of ['', 'x', 't4-7-3-0', 't1-11-3-0', 't1-0-3-0', 't1-7-11-0', 't1-7-0-0', 't2-7-3-1', 't1-7-3', '7x3']) {
    assert.equal(EXERCISE.itemFromId(id), null, id);
  }
});

test('makeItem uses only rnd, so the same numbers give the same items', () => {
  const sequence = (values) => { let i = 0; return () => values[i++ % values.length]; };
  assert.equal(EXERCISE.makeItem('tafel-7', 2, sequence([0.25])).id, 't2-7-3-0');
  assert.equal(EXERCISE.makeItem('tafel-7', 3, sequence([0.25, 0.25])).id, 't3-7-3-1');
  assert.equal(EXERCISE.makeItem('tafel-7', 3, sequence([0.25, 0.75])).id, 't3-7-3-0');
});

test('every item is valid and its id has at most 64 characters', () => {
  for (const id of everyItem()) {
    const item = EXERCISE.itemFromId(id);
    assert.ok(item, id);
    assert.equal(item.id, id);
    assert.ok(id.length <= 64);
    assert.equal(Number(item.correct), item.a * item.b);
  }
});

test('the wrong choices are two different numbers, never the answer, and the first is the buurtafel', () => {
  for (let a = 1; a <= 10; a++) for (let b = 1; b <= 10; b++) {
    const wrong = wrongChoices(a, b);
    assert.equal(wrong.length, 2, `${a} × ${b}`);
    assert.notEqual(wrong[0], wrong[1]);
    assert.ok(wrong.every((x) => x > 0 && x !== a * b), `${a} × ${b}: ${wrong}`);
    assert.equal(classifyError(a, b, wrong[0]).type, 'buurtafel', `${a} × ${b}`);
  }
});

test('wrongAnswer for the automatic test is one of the choices of level 1', () => {
  for (const id of everyItem()) {
    const item = EXERCISE.itemFromId(id);
    assert.deepEqual(wrongChoices(item.a, item.b).map(String).includes(EXERCISE.wrongAnswer(item)), true, id);
    assert.notEqual(EXERCISE.wrongAnswer(item), EXERCISE.correctAnswer(item));
  }
});
