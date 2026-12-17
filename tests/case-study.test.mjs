import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { getCaseStudy } from '../lib/case-study.ts';

const de = getCaseStudy(false);
const en = getCaseStudy(true);

/** Every visible string of a case study, in a stable order. */
function texts(c) {
  return [
    c.eyebrow, ...c.title, c.intro,
    ...c.facts.flatMap(fact => [fact.label, fact.value]),
    ...Object.values(c.rowLabels),
    ...c.cards.flatMap(card => [card.label, card.title, card.challenge, card.approach, card.result]),
    c.stackLabel, ...c.stack,
    ...c.more.flatMap(brief => [
      brief.label, brief.title,
      ...brief.facts.flatMap(fact => [fact.label, fact.value]),
      brief.challenge, brief.approach, brief.result, ...brief.stack,
    ]),
    c.note, c.cta,
  ];
}

test('German and English case studies share one structure', () => {
  for (const c of [de, en]) {
    assert.deepEqual(c.cards.map(card => card.service), ['cicd', 'sre', 'platform', 'cloud']);
    assert.equal(c.title.length, 2);
    assert.equal(c.facts.length, 4);
    assert.equal(c.more.length, 1);
    for (const brief of c.more) assert.equal(brief.facts.length, 3);
    for (const text of texts(c)) assert.ok(typeof text === 'string' && text.trim().length > 0, 'every text is a non-empty string');
  }
  assert.deepEqual(de.cards.map(card => card.label), ['DevOps & CI/CD', 'Site Reliability Engineering', 'Platform Engineering', 'Cloud Engineering']);
  assert.deepEqual(en.cards.map(card => card.label), de.cards.map(card => card.label));
  assert.deepEqual(en.stack, de.stack);
  assert.deepEqual(en.more.map(brief => brief.stack), de.more.map(brief => brief.stack));
  assert.equal(texts(en).length, texts(de).length);
});

test('case study exposes no infrastructure identifiers or compliance claims', () => {
  const all = [...texts(de), ...texts(en)].join('\n');
  assert.doesNotMatch(all, /\b\d{1,3}(?:\.\d{1,3}){3}\b/, 'no IPv4 address');
  assert.doesNotMatch(all, /\d{6,}/, 'no long numeric ID');
  assert.doesNotMatch(all, /[^\s@]+@[^\s@]+\.[^\s@]+/, 'no email address');
  assert.doesNotMatch(all, /pci/i, 'no compliance claim');
});

test('case study avoids locally denylisted client terms', (t) => {
  const file = new URL('../.case-study-denylist', import.meta.url);
  if (!existsSync(file)) {
    t.skip('no local .case-study-denylist; the client-name check runs only where that file exists');
    return;
  }
  const terms = readFileSync(file, 'utf8').split('\n').map(line => line.trim().toLowerCase()).filter(line => line && !line.startsWith('#'));
  assert.ok(terms.length > 0, '.case-study-denylist contains at least one term');
  const all = [...texts(de), ...texts(en)].join('\n').toLowerCase();
  for (const term of terms) assert.ok(!all.includes(term), `denylisted term found: ${term}`);
});
