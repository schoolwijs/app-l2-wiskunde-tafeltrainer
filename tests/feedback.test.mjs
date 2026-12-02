import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classifyError } from '../js/errors.js';
import { explainMistake } from '../js/feedback.js';

const explain = (a, b, response) => explainMistake(a, b, response, classifyError(a, b, response));

test('buurtafel: names the neighbouring table', () => {
  assert.equal(explain(7, 3, 24), 'Bijna! 7 × 3 = 21. Jij gaf 24 — dat is 8 × 3, de buurtafel.');
});

test('buurtafel: one step too far or too early in the same table', () => {
  assert.equal(explain(7, 3, 28), 'Bijna! 7 × 3 = 21. Jij gaf 28 — dat is 7 × 4, één stapje te ver in de tafel van 7.');
  assert.equal(explain(7, 3, 14), 'Bijna! 7 × 3 = 21. Jij gaf 14 — dat is 7 × 2, één stapje te vroeg in de tafel van 7.');
});

test('optelling: points at the operator', () => {
  assert.equal(explain(7, 3, 10), 'Kijk goed naar het teken! Jij gaf 10, dat is 7 + 3. Maar 7 × 3 = 21.');
});

test('omgewisseld: says the digits swapped places', () => {
  assert.equal(explain(4, 3, 21), 'Bijna! 4 × 3 = 12. Jij schreef 21: de cijfers staan omgewisseld.');
});

test('andere: counts along in jumps of the table', () => {
  assert.equal(explain(7, 3, 25), 'Nog niet. 7 × 3 = 21. Tel maar mee in sprongen van 7: 7, 14, 21.');
});

test('andere with factor 1: no counting needed', () => {
  assert.equal(explain(6, 1, 9), 'Nog niet. 6 × 1 = 6: één keer 6 is gewoon 6.');
});
