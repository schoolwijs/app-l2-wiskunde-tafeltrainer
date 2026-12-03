// Tafeltrainer: practise the multiplication tables in short series, without time pressure.
import { TABLES, bringBack, makeSeries, normalizeTables, normalizeCount, startWith } from './quiz.js';
import { classifyError } from './errors.js';
import { explainMistake } from './feedback.js';

const $ = (id) => document.getElementById(id);
const input = $('answerInput');
const warn = (err) => console.warn('Schoolwijs:', err);

// Inside the Schoolwijs speler the SDK brings settings, rewards and a place for the evidence.
// On its own (no /_sdk/v1.js) the app runs with the defaults and reports nothing.
async function connectSchoolwijs() {
  if (!window.Schoolwijs) return null;
  try {
    return await window.Schoolwijs.connect();
  } catch (err) {
    warn(err);
    return null;
  }
}

const sw = await connectSchoolwijs();
const settings = sw?.context.settings ?? {};
const assigned = Boolean(sw?.context.assignment); // the teacher already chose the tables
const mode = sw?.context.mode ?? 'standalone';

// Remember the last chosen tables. Inside Schoolwijs localStorage is the SDK's shim, which is
// filled once connect() resolves (needs "uses": ["storage"] in schoolwijs.json).
const TABLES_KEY = 'tafeltrainer.tables';
const remember = !assigned && (mode === 'learner' || mode === 'standalone');

// On the digibord the whole class thinks along: no input, no XP, the teacher reveals the answer.
const classroom = mode === 'classroom';

function rememberedTables() {
  if (!remember) return null;
  try {
    const saved = JSON.parse(localStorage.getItem(TABLES_KEY));
    return Array.isArray(saved) && saved.length ? saved : null;
  } catch {
    return null;
  }
}

function rememberTables(tables) {
  if (!remember) return;
  try {
    localStorage.setItem(TABLES_KEY, JSON.stringify(tables));
  } catch {
    // No storage available (e.g. private mode): the app works fine without it.
  }
}

// The sums that went wrong come back in the next series, until they are right at the first try.
const HARD_KEY = 'tafeltrainer.hard';

function hardSums() {
  try {
    const saved = JSON.parse(localStorage.getItem(HARD_KEY));
    return Array.isArray(saved) ? saved.map(String) : [];
  } catch {
    return [];
  }
}

function rememberSum(q, wentWrong) {
  const others = hardSums().filter((item) => item !== q.item);
  try {
    localStorage.setItem(HARD_KEY, JSON.stringify(wentWrong ? [...others, q.item] : others));
  } catch {
    // No storage available: the next series has new sums only.
  }
}

const state = {
  tables: normalizeTables(rememberedTables() ?? settings.tables),
  count: normalizeCount(settings.count),
  series: [],
  index: 0,
  correct: 0,
  missed: [],
  shownAt: 0,
};

function show(screen) {
  for (const id of ['setup', 'quiz', 'result']) $(id).hidden = id !== screen;
}

function tablesLabel(tables) {
  if (tables.length === 1) return `Tafel van ${tables[0]}`;
  return `Tafels van ${tables.slice(0, -1).join(', ')} en ${tables.at(-1)}`;
}

// ---------- (a) Kies je tafels ----------
function showSetup() {
  $('tableGrid').replaceChildren(...TABLES.map((table) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'sw-tile table-tile';
    tile.dataset.table = table;
    tile.setAttribute('aria-label', `Tafel van ${table}`);
    tile.innerHTML = `<span class="tile-label">tafel van</span><span class="tile-number">${table}</span>`;
    tile.addEventListener('click', () => toggleTable(table));
    return tile;
  }));
  updateSetup();
  $('tablesPill').hidden = true;
  show('setup');
}

function toggleTable(table) {
  state.tables = state.tables.includes(table)
    ? state.tables.filter((t) => t !== table)
    : [...state.tables, table].sort((a, b) => a - b);
  updateSetup();
}

function updateSetup() {
  for (const tile of $('tableGrid').children) {
    tile.setAttribute('aria-pressed', String(state.tables.includes(Number(tile.dataset.table))));
  }
  $('startBtn').disabled = state.tables.length === 0;
}

// ---------- (b) Vraag ----------
function startSeries() {
  rememberTables(state.tables);
  state.series = makeSeries(state.tables, state.count);
  if (!classroom) state.series = startWith(state.series, hardSums());
  state.index = 0;
  state.correct = 0;
  state.missed = [];
  $('tablesPill').textContent = tablesLabel(state.tables);
  $('tablesPill').hidden = false;
  show('quiz');
  askQuestion();
  sw?.progress(0, state.series.length);
}

function askQuestion() {
  const q = state.series[state.index];
  $('sumA').textContent = q.table;
  $('sumB').textContent = q.factor;
  setSumAnswer('?', 'unknown');
  setProgress(state.index);
  input.value = '';
  updateCheckButton();
  $('feedback').hidden = true;
  $('answerForm').hidden = classroom;
  $('board').hidden = !classroom;
  $('revealBtn').disabled = false;
  $('boardNextBtn').textContent = state.index + 1 < state.series.length ? 'Volgende' : 'Afronden';
  if (classroom) $('revealBtn').focus();
  else input.focus();
  state.shownAt = performance.now();
}

function revealAnswer() {
  setSumAnswer(String(state.series[state.index].answer), 'answer-shown');
  $('revealBtn').disabled = true;
  $('boardNextBtn').focus();
}

function nextOnBoard() {
  setProgress(state.index + 1);
  sw?.progress(state.index + 1, state.series.length);
  nextQuestion();
}

function setSumAnswer(text, className) {
  $('sumAnswer').textContent = text;
  $('sumAnswer').className = className;
}

function setProgress(answered) {
  const total = state.series.length;
  $('progressLabel').textContent = `Vraag ${state.index + 1} van ${total}`;
  $('progressBar').style.width = `${(answered / total) * 100}%`;
}

function updateCheckButton() {
  $('checkBtn').disabled = input.value === '';
}

function typeKey(key) {
  if (key === 'erase') input.value = input.value.slice(0, -1);
  else if (input.value.length < 3) input.value += key;
  updateCheckButton();
  input.focus();
}

// ---------- (c) Feedback ----------
function checkAnswer(event) {
  event.preventDefault();
  if (input.value === '') return;
  const q = state.series[state.index];
  const response = Number(input.value);
  const error = classifyError(q.table, q.factor, response);
  const ms = Math.round(performance.now() - state.shownAt);
  if (error) {
    state.missed.push(q);
    state.series = bringBack(state.series, q, state.index + 4);
  } else state.correct += 1;
  rememberSum(q, state.missed.some((missed) => missed.item === q.item));
  setProgress(state.index + 1);
  showFeedback(q, response, error);
  reportAnswer(q, response, error, ms);
  sw?.progress(state.index + 1, state.series.length);
}

// Evidence per question. XP is shown by the speler on its result card only, never per answer.
function reportAnswer(q, response, error, ms) {
  if (!sw) return;
  const answer = {
    item: q.item,
    skills: [q.skill],
    correct: !error,
    response: String(response),
    expected: String(q.answer),
    ms,
  };
  if (error) answer.errorType = error.type;
  sw.evidence.answer(answer).catch(warn);
}

function showFeedback(q, response, error) {
  $('answerForm').hidden = true;
  setSumAnswer(String(q.answer), error ? 'answer-shown' : 'answer-right');
  $('feedback').classList.toggle('is-right', !error);
  $('feedbackTitle').hidden = Boolean(error);
  $('feedbackText').textContent = error ? explainMistake(q.table, q.factor, response, error) : '';
  $('nextBtn').textContent = state.index + 1 < state.series.length ? 'Volgende vraag' : 'Bekijk mijn resultaat';
  $('feedback').hidden = false;
  $('nextBtn').focus();
}

function nextQuestion() {
  state.index += 1;
  if (state.index < state.series.length) askQuestion();
  else showResult();
}

// ---------- (d) Resultaat ----------
function showResult() {
  const max = state.series.length;
  if (classroom) {
    $('resultTitle').textContent = 'Reeks klaar!';
    $('resultScore').textContent = `${max} sommen geoefend`;
    $('resultHint').textContent = 'Goed gewerkt, allemaal samen!';
    show('result');
    $('againBtn').focus();
    sw?.evidence.complete().catch(warn);
    return;
  }
  const { correct } = state;
  const praise = correct === max ? 'Alles juist' : correct >= max * 0.7 ? 'Knap gedaan' : 'Goed geoefend';
  const alias = sw?.context.learner?.alias;
  $('resultTitle').textContent = alias ? `${praise}, ${alias}!` : `${praise}!`;
  $('resultScore').textContent = `${correct} van de ${max} juist`;
  const missed = [...new Set(state.missed.map((q) => `${q.table} × ${q.factor}`))];
  $('resultHint').textContent = missed.length
    ? `Oefen deze nog eens: ${missed.join(', ')}.`
    : 'Elke som in één keer goed!';
  show('result');
  $('againBtn').focus();
  sw?.evidence.complete({ score: correct, max }).catch(warn);
}

// ---------- Start ----------
input.addEventListener('input', () => {
  input.value = input.value.replace(/\D/g, '').slice(0, 3);
  updateCheckButton();
});
$('keypad').addEventListener('click', (event) => {
  const key = event.target.closest('[data-key]');
  if (key) typeKey(key.dataset.key);
});
$('answerForm').addEventListener('submit', checkAnswer);
$('startBtn').addEventListener('click', startSeries);
$('nextBtn').addEventListener('click', nextQuestion);
$('revealBtn').addEventListener('click', revealAnswer);
$('boardNextBtn').addEventListener('click', nextOnBoard);
$('againBtn').addEventListener('click', () => (assigned ? startSeries() : showSetup()));

if (classroom) {
  document.documentElement.classList.add('is-classroom');
  $('setupTitle').textContent = 'Welke tafels oefenen we samen?';
}
if (assigned) startSeries();
else showSetup();
sw?.ready();
