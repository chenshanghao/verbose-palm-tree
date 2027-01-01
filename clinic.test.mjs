import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const files = [...read('index.html').matchAll(/<script defer src="([^"]+)"/g)].map(m => m[1]);
const context = vm.createContext({});
for (const path of files) {
  const source = new vm.Script(read(path), { filename: path });
  if (!['src/app.js', 'src/demo.js'].includes(path)) source.runInContext(context);
}
const { CASES, TESTS, DRUG, ART, DOCTOR, REFS, ICONS, lab, scoring, lesson, decodeRx } =
  vm.runInContext('({ CASES, TESTS, DRUG, ART, DOCTOR, REFS, ICONS, lab, scoring, lesson, decodeRx })', context);

function reference(c) {
  const rx = c.plans.slice(0, 1);
  return {
    actions: [...c.key],
    orders: c.demoTest ? [{ items: [c.demoTest], transfer: Boolean(c.urgent) }] : [],
    dx: c.answer,
    evidence: c.key.filter(key => key !== 'q5').slice(0, 2),
    rx,
    noRx: !rx.length,
    dest: c.urgent ? 2 : 0,
    advice: c.advice[0],
  };
}

test('静态入口和配图齐全', () => {
  assert.equal(CASES.length, 18);
  assert.equal(new Set(CASES.map(c => c.dept)).size, 11);
  assert.equal(Object.keys(TESTS).length, 33);
  assert.equal(ART.length, 2);
  for (const group of ART) assert.equal(group.length, CASES.length);
  for (const path of [...ART.flat(), DOCTOR, 'assets/icon.svg', 'src/style.css']) {
    assert.ok(existsSync(new URL(path, root)), path);
  }
});

for (const [i, c] of CASES.entries()) {
  test('病例 ' + (i + 1) + ' · ' + c.title, () => {
    assert.equal(c.id, i);
    assert.equal(c.q.length, 6);
    assert.equal(c.e.length, 4);
    assert.equal(c.options.length, 5);
    assert.equal(c.advice.length, 3);
    assert.ok(c.refs.length);
    for (const id of c.refs) assert.match(REFS[id][1], /^https:\/\//);
    for (const key of c.key) assert.ok(c[key[0]][Number(key[1])]);
    for (const key of [...c.useful, ...c.need]) assert.ok(c.tests.includes(key), key);
    for (const key of c.tests) {
      assert.ok(ICONS[TESTS[key][4]], key);
      assert.ok(lab(c, key), key);
    }
    if (c.demoTest) assert.ok(c.tests.includes(c.demoTest));
    const frames = lesson(c);
    assert.ok(frames.every(row => row.length === 6 && row.every(Boolean)));
    assert.equal(frames.at(-1)[0], '交代与复盘');
    const state = reference(c);
    assert.equal(scoring(c, state).score, 100);
    for (const plan of c.plans) {
      const [drug, mg, times, days] = decodeRx(plan);
      for (const [index, val] of [mg, times, days].entries()) {
        assert.ok(DRUG[drug][index + 3].includes(val), plan);
      }
      assert.equal(scoring(c, { ...state, rx: [plan] }).score, 100);
    }
    const wrong = scoring(c, { ...state, dx: c.options[1] });
    assert.equal(wrong.correct, false);
    assert.ok(wrong.score < 100);
    if (c.urgent) {
      const missed = scoring(c, { ...state, dest: 0 });
      assert.ok(missed.safety && missed.score <= 59);
    }
  });
}

test('已知过敏、漏转和延误不能获得高分', () => {
  const uti = CASES[1];
  const allergy = scoring(uti, { ...reference(uti), rx: [CASES[0].plans[0]] });
  assert.ok(allergy.safety && allergy.score <= 59);
  const abdomen = CASES[4];
  const late = scoring(abdomen, {
    ...reference(abdomen),
    orders: [{ items: ['abdct'], transfer: false }],
  });
  assert.ok(late.safety && late.score <= 59);
});

