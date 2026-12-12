import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXERCISE, manifest, keys } from './exercise.mjs';

test('the skills of the code are the skills of the manifest, each with a goal', () => {
  assert.deepEqual(EXERCISE.skills, Object.keys(manifest.skills));
  for (const skill of EXERCISE.skills) assert.deepEqual(manifest.skills[skill].goals, ['lo:l4-2-2-17'], skill);
});

test('the keys block of the code is the manifest', () => {
  assert.deepEqual(keys.skills, Object.keys(manifest.skills));
  assert.deepEqual(keys.errorTypes, Object.keys(manifest.errorTypes));
  assert.deepEqual(keys.milestones, Object.keys(manifest.milestones));
  assert.deepEqual(keys.settings, Object.keys(manifest.settings));
});

test('the milestones of the code are the milestones of the manifest', () => {
  assert.deepEqual(EXERCISE.milestones.map((m) => m.id), Object.keys(manifest.milestones));
});

test('the tables on the start screen and in the manifest are the same, with the same default', () => {
  const [choice] = EXERCISE.choices;
  assert.deepEqual(choice.options.map((o) => o.value), manifest.settings.skills.options.map((o) => o.value));
  assert.deepEqual(EXERCISE.defaults.skills, manifest.settings.skills.default);
  assert.equal(EXERCISE.defaults.aantal, manifest.settings.aantal.default);
});

test('every error type that a wrong answer can give is declared', () => {
  for (let a = 1; a <= 10; a++) for (let b = 1; b <= 10; b++) for (let response = 0; response <= 120; response++) {
    if (response === a * b) continue;
    const verdict = EXERCISE.assess({ a, b, level: 2 }, String(response));
    assert.ok(keys.errorTypes.includes(verdict.errorType), `${a} × ${b}, answer ${response}`);
  }
});

test('the levels of the code are the start levels that a teacher can choose', () => {
  assert.equal(manifest.settings.startNiveau.max, EXERCISE.levels);
});
