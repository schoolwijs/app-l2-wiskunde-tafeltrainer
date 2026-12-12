import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classifyError, explainMistake, hintFor } from './exercise.mjs';

const explain = (a, b, response) => explainMistake(a, b, response, classifyError(a, b, response));
const hint = (a, b, response) => hintFor(a, b, classifyError(a, b, response));
const plain = (html) => html.replace(/<\/p><p>/g, ' ').replace(/<[^>]+>/g, '');

test('buurtafel in the other table names the neighbouring sum', () => {
  assert.equal(plain(explain(7, 3, 24)), 'Bijna! 7 × 3 = 21. Jij gaf 24. Dat is 8 × 3, de buurtafel.');
});

test('buurtafel in the same table says one step too far or too early', () => {
  assert.match(explain(7, 3, 28), /7 × 4, één stapje te ver in de tafel van 7/);
  assert.match(explain(7, 3, 14), /7 × 2, één stapje te vroeg in de tafel van 7/);
});

test('optelling points at the sign', () => {
  assert.equal(plain(explain(7, 3, 10)), 'Kijk goed naar het teken! Jij gaf 10, dat is 7 + 3. Maar 7 × 3 = 21.');
});

test('omgewisseld says that the digits are swapped', () => {
  assert.match(explain(4, 3, 21), /de cijfers staan omgewisseld/);
});

test('andere counts in jumps of the table, and handles × 1', () => {
  assert.match(explain(7, 3, 25), /Tel maar mee in sprongen van 7: 7, 14, 21\./);
  assert.match(explain(6, 1, 0), /Eén keer 6 is gewoon 6\./);
});

test('a tip never gives the answer away', () => {
  for (let a = 1; a <= 10; a++) {
    for (let b = 1; b <= 10; b++) {
      const answer = String(a * b);
      if (a * b === a || a * b === b) continue; // × 1: the answer is a number of the question itself
      for (let response = 0; response <= 120; response++) {
        if (response === a * b) continue;
        const words = hint(a, b, response).split(/[^0-9]+/);
        assert.ok(!words.includes(answer), `${a} × ${b}, answer ${response}: ${hint(a, b, response)}`);
      }
    }
  }
});
