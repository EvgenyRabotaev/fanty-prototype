import fs from 'node:fs';
import { buildSessionDeck, THEMES, themeOf, freeCards, LEVELS } from '../lib/deck-builder.js';

const deck = JSON.parse(fs.readFileSync(new URL('../data/deck.json', import.meta.url), 'utf8'));
const cards = deck.cards;
let fails = 0, checks = 0;
function ok(cond, msg) { checks++; if (!cond) { fails++; console.log('FAIL', msg); } }

// deck composition
ok(!cards.some(c => c.level === 'goryacho'), 'no goryacho in active deck');
const free = freeCards(cards);
const byLvl = {}; free.forEach(c => byLvl[c.level] = (byLvl[c.level] || 0) + 1);
console.log('free classic cards by level', byLvl, 'total', free.length);
ok(free.length === 260 && byLvl.nezhno === 100 && byLvl.teplo === 80 && byLvl.smelo === 80, 'free counts 100/80/80');
const paid = JSON.parse(fs.readFileSync('/workspace/fanty/playbooks/paid_pack_goryacho.json', 'utf8'));
ok(paid.cards.length === 100 && paid.cards.every(c => c.level === 'goryacho'), 'paid pack has 100 goryacho cards');
const unmapped = free.filter(c => !themeOf(c));
ok(unmapped.length === 0, 'every free card maps to a theme: ' + unmapped.map(c => c.survey_tag).join(','));
ok(THEMES.length >= 8 && THEMES.length <= 10, '8-10 themes');
for (const t of THEMES) {
  const n = free.filter(c => themeOf(c) === t.id).length;
  console.log('theme', t.ru, n);
  ok(n >= 9, 'theme ' + t.id + ' has enough cards (' + n + ')');
}

const fill = v => THEMES.map(() => v);
const seq = list => list.map(c => LEVELS.indexOf(c.level)).join('');
function checkDeck(d, len, label, sel) {
  ok(d.cards.length === len, label + ' length ' + d.cards.length + ' == ' + len);
  ok(new Set(d.cards.map(c => c.id)).size === d.cards.length, label + ' no duplicates');
  ok(d.cards.every(c => LEVELS.includes(c.level) && (c.pack || 'classic') === 'classic'), label + ' only free classic cards');
  if (sel && sel.mode === 'ceiling') ok(d.cards.every(c => LEVELS.indexOf(c.level) <= sel.lvl), label + ' respects ceiling');
  if (sel && sel.mode === 'single' && d.layer !== 4) ok(d.cards.every(c => LEVELS.indexOf(c.level) === sel.lvl), label + ' single level');
}

// skipped survey, lengths and ceilings
for (const len of [12, 20, 30]) {
  for (const lvl of [0, 1, 2]) {
    const sel = { mode: 'ceiling', lvl };
    const d = buildSessionDeck({ cards, len, sel, answers: null });
    checkDeck(d, len, 'skip len' + len + ' ceil' + lvl, sel);
    ok(d.layer === 0 && d.note === '', 'skip layer 0');
    const s = seq(d.cards);
    ok(LEVELS.indexOf(d.cards[0].level) === 0 || lvl === 0, 'starts gentle');
    for (let i = 1; i < s.length; i++) ok(+s[i] >= +s[i - 1], 'non-decreasing progression ' + s);
    if (lvl > 0) console.log('skip', len, 'ceil', lvl, s);
  }
  for (const lvl of [1, 2]) {
    const sel = { mode: 'single', lvl };
    checkDeck(buildSessionDeck({ cards, len, sel, answers: null }), len, 'single ' + lvl, sel);
  }
}
// invalid length falls back to default 20
ok(buildSessionDeck({ cards, len: 24, sel: { mode: 'ceiling', lvl: 2 } }).cards.length === 20, 'unknown length -> 20');

// survey layers
const sel2 = { mode: 'ceiling', lvl: 2 };
const scenarios = [
  ['all Да', [fill('want'), fill('want')], 1],
  ['layer 2: Да + Может быть', [fill('want'), fill('maybe')], 2],
  ['layer 2: mutual Может быть', [fill('maybe'), fill('maybe')], 2],
];
for (const [name, ans, exp] of scenarios) for (const len of [12, 20, 30]) {
  const d = buildSessionDeck({ cards, len, sel: sel2, answers: ans });
  checkDeck(d, len, name + ' ' + len, sel2);
  ok(d.layer === exp, name + ' -> layer ' + exp + ' got ' + d.layer);
  console.log(name, len, 'layer', d.layer, seq(d.cards));
}
// layer 1 with one mutual Да theme that has many cards (talk = 40)
{
  const a = fill('no'), b = fill('no'); a[2] = 'want'; b[2] = 'want';
  for (const len of [12, 20, 30]) {
    const d = buildSessionDeck({ cards, len, sel: sel2, answers: [a, b] });
    checkDeck(d, len, 'one mutual talk ' + len, sel2);
    ok(d.layer === 1 && d.cards.every(c => themeOf(c) === 'talk'), 'one mutual theme layer 1, len ' + len + ' got ' + d.layer);
  }
}
// layer 3: disjoint Да themes, each vetoed by the other partner -> no theme without a Нет? construct: A says Да on touch, Нет elsewhere; B says Да on massage, Нет elsewhere.
// Then every theme has a Нет -> layer 4. For layer 3 need a theme neither said no but not both maybe/want? impossible.
// Layer 3 is reached when layers 1+2 union < len but union of non-no >= len. Since layer3 == layer1+layer2, layer 3 triggers only if...
// Actually l3 = l1+l2 always. So layer 3 is only reached if p1 and p2 are < len but p3 >= len, which cannot happen if p3 == p2.
// Unless scope filters differ. They don't. So layer 3 is a safety alias. We'll still verify the no-veto rule.
{
  const a = fill('no'), b = fill('no');
  a[0] = 'want'; b[0] = 'maybe'; // touch: layer 2, 19 cards
  a[1] = 'maybe'; b[1] = 'maybe'; // massage layer 2
  const d = buildSessionDeck({ cards, len: 30, sel: sel2, answers: [a, b] });
  checkDeck(d, 30, 'touch+massage 30', sel2);
  console.log('touch+massage 30 layer', d.layer, seq(d.cards));
  ok(d.cards.every(c => ['touch', 'massage'].includes(themeOf(c)) || d.layer === 4), 'no vetoed theme cards');
}
// 0 matches: everyone says Нет to everything
for (const len of [12, 20, 30]) {
  const d = buildSessionDeck({ cards, len, sel: sel2, answers: [fill('no'), fill('no')] });
  checkDeck(d, len, 'zero match ' + len);
  ok(d.layer === 4 && d.note.length > 0, 'zero match -> base layer 4, len ' + len + ' got ' + d.layer);
  ok(d.cards.every(c => c.level === 'nezhno'), 'base deck is gentle');
  console.log('zero', len, 'layer', d.layer, seq(d.cards), d.note);
}
// almost everything vetoed: one theme maybe by one, no by other -> still no non-veto theme
{
  const a = fill('no'), b = fill('no'); a[5] = 'want';
  const d = buildSessionDeck({ cards, len: 20, sel: sel2, answers: [a, b] });
  checkDeck(d, 20, 'almost all vetoed');
  ok(d.layer === 4, 'almost all vetoed -> base, got ' + d.layer);
}
// veto respected when fallback to base: veto dance only, others maybe but few? all maybe except veto kisses
{
  const a = fill('maybe'), b = fill('maybe'); a[3] = 'no';
  const d = buildSessionDeck({ cards, len: 30, sel: sel2, answers: [a, b] });
  checkDeck(d, 30, 'maybe with kisses veto', sel2);
  ok(d.cards.every(c => themeOf(c) !== 'kisses'), 'vetoed kisses excluded');
  console.log('veto kisses', d.layer);
}
// object-form answers (as sent over the room channel)
{
  const o = {}; THEMES.forEach((_, i) => o[i] = 'want');
  const d = buildSessionDeck({ cards, len: 12, sel: sel2, answers: [o, o] });
  ok(d.layer === 1 && d.cards.length === 12, 'object answers');
}
// random stress: 2000 random answer pairs, all lengths, never dead-end, never includes vetoed theme unless base safety net
let bad = 0; const layerHist = {};
for (let k = 0; k < 2000; k++) {
  const r = () => ['want', 'maybe', 'no'][Math.floor(Math.random() * 3)];
  const a = THEMES.map(r), b = THEMES.map(r);
  const len = [12, 20, 30][k % 3], lvl = k % 3;
  const sel = { mode: k % 5 === 0 ? 'single' : 'ceiling', lvl };
  const d = buildSessionDeck({ cards, len, sel, answers: [a, b] });
  layerHist[d.layer] = (layerHist[d.layer] || 0) + 1;
  const veto = THEMES.filter((_, i) => a[i] === 'no' || b[i] === 'no').map(t => t.id);
  if (d.cards.length !== len || new Set(d.cards.map(c => c.id)).size !== len) bad++;
  if (d.layer < 4 && d.cards.some(c => veto.includes(themeOf(c)))) bad++;
  if (d.layer > 1 && !d.note) bad++;
  if (d.cards.some(c => !LEVELS.includes(c.level))) bad++;
}
ok(bad === 0, 'stress failures ' + bad);
console.log('stress layer histogram', layerHist);

console.log(fails ? 'FAILED ' + fails + ' of ' + checks : 'ALL OK (' + checks + ' checks)');
process.exit(fails ? 1 : 0);
