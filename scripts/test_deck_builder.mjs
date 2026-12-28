import fs from 'node:fs';
import { buildSessionDeck, THEMES, themeOf, freeCards, LEVELS, levelRange, levelSet, isLongCard, maxLongCards } from '../lib/deck-builder.js';
import { levelsSummary, normLevels } from '../lib/level-range.js';

const deck = JSON.parse(fs.readFileSync(new URL('../data/deck.json', import.meta.url), 'utf8'));
const cards = deck.cards;
let fails = 0, checks = 0;
function ok(cond, msg) { checks++; if (!cond) { fails++; console.log('FAIL', msg); } }

// deck composition
ok(!cards.some(c => c.level === 'goryacho'), 'no goryacho in active deck');
const free = freeCards(cards);
const byLvl = {}; free.forEach(c => byLvl[c.level] = (byLvl[c.level] || 0) + 1);
console.log('free classic cards by level', byLvl, 'total', free.length);
ok(free.length === 296 && byLvl.nezhno === 100 && byLvl.teplo === 80 && byLvl.smelo === 116, 'free counts 100/80/116');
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


// ---------- level range [min, max] ----------
ok(JSON.stringify(levelRange(null)) === '[0,2]', 'default range [0,2]');
ok(JSON.stringify(levelRange({ mode: 'ceiling', lvl: 1 })) === '[0,1]', 'old ceiling 1 -> [0,1]');
ok(JSON.stringify(levelRange({ mode: 'single', lvl: 2 })) === '[2,2]', 'old single 2 -> [2,2]');
ok(JSON.stringify(levelRange({ minLevel: 1, maxLevel: 2 })) === '[1,2]', 'minLevel/maxLevel form');
ok(JSON.stringify(levelRange({ min: 2, max: 1 })) === '[1,2]', 'reversed range normalized');
ok(JSON.stringify(levelRange({ min: -3, max: 9 })) === '[0,2]', 'range clamped');
const ranges = [[0, 0], [1, 1], [2, 2], [1, 2], [0, 1], [0, 2]];
const inRange = (d, lo, hi) => d.cards.every(c => { const li = LEVELS.indexOf(c.level); return li >= lo && li <= hi; });
const nonDec = d => { const s = d.cards.map(c => LEVELS.indexOf(c.level)); for (let i = 1; i < s.length; i++) if (s[i] < s[i - 1]) return false; return true; };
for (const [lo, hi] of ranges) for (const len of [12, 20, 30]) {
  const sel = { min: lo, max: hi };
  const d = buildSessionDeck({ cards, len, sel, answers: null });
  const label = 'range [' + lo + ',' + hi + '] skip ' + len;
  checkDeck(d, len, label);
  ok(inRange(d, lo, hi), label + ' stays in range: ' + seq(d.cards));
  ok(nonDec(d), label + ' progressive: ' + seq(d.cards));
  ok(LEVELS.indexOf(d.cards[0].level) === lo, label + ' starts at min level');
  if (lo === hi) ok(d.cards.every(c => LEVELS.indexOf(c.level) === lo), label + ' single level only');
  else ok(d.cards.some(c => LEVELS.indexOf(c.level) === hi), label + ' reaches max level');
  if (lo < hi) console.log(label, seq(d.cards));
  // survey scenarios inside the range
  const surveySets = [
    ['all want', [fill('want'), fill('want')]],
    ['want+maybe', [fill('want'), fill('maybe')]],
    ['few matches', [(() => { const a = fill('no'); a[2] = 'want'; a[6] = 'maybe'; return a; })(), (() => { const b = fill('no'); b[2] = 'maybe'; return b; })()]],
    ['zero matches', [fill('no'), fill('no')]],
    ['almost all vetoed', [(() => { const a = fill('no'); a[5] = 'want'; return a; })(), fill('no')]],
  ];
  for (const [nm, ans] of surveySets) {
    const ds = buildSessionDeck({ cards, len, sel, answers: ans });
    const l2 = label.replace('skip', 'survey ' + nm);
    checkDeck(ds, len, l2);
    ok(inRange(ds, lo, hi), l2 + ' stays in range (layer ' + ds.layer + '): ' + seq(ds.cards));
    if (nm === 'zero matches') ok(ds.layer === 4, l2 + ' -> layer 4');
    if (nm === 'zero matches' && lo > 0) ok(ds.cards.every(c => c.level !== 'nezhno'), l2 + ' fallback does not pull Нежно');
    if (lo === hi) ok(ds.cards.every(c => LEVELS.indexOf(c.level) === lo), l2 + ' single level only');
  }
}
// range stress with survey: never leaves the range, never dead-ends
{
  let badR = 0;
  for (let k = 0; k < 1500; k++) {
    const r = () => ['want', 'maybe', 'no'][Math.floor(Math.random() * 3)];
    const a = THEMES.map(r), b = THEMES.map(r);
    const [lo, hi] = ranges[k % ranges.length], len = [12, 20, 30][k % 3];
    const d = buildSessionDeck({ cards, len, sel: k % 2 ? { min: lo, max: hi } : { minLevel: lo, maxLevel: hi }, answers: k % 7 === 0 ? null : [a, b] });
    if (d.cards.length !== len || new Set(d.cards.map(c => c.id)).size !== len) badR++;
    if (!inRange(d, lo, hi)) badR++;
  }
  ok(badR === 0, 'range stress failures ' + badR);
}


// ---------- level checkboxes: arbitrary subsets { levels: [...] } ----------
const J = x => JSON.stringify(x);
ok(J(levelSet(null)) === '[0,1,2]', 'default set [0,1,2]');
ok(J(levelSet({ levels: [2] })) === '[2]', 'set [2]');
ok(J(levelSet({ levels: [2, 0] })) === '[0,2]', 'set [2,0] sorted -> [0,2]');
ok(J(levelSet({ levels: [1, 1, 2] })) === '[1,2]', 'set duplicates removed');
ok(J(levelSet({ levels: [] })) === '[0,1,2]', 'empty set -> default all');
ok(J(levelSet({ levels: [7, -1] })) === '[0,1,2]', 'invalid set -> default all');
ok(J(levelSet({ min: 1, max: 2 })) === '[1,2]', 'old {min,max} 1..2 -> [1,2]');
ok(J(levelSet({ minLevel: 0, maxLevel: 1 })) === '[0,1]', 'old minLevel/maxLevel 0..1 -> [0,1]');
ok(J(levelSet({ lo: 1, hi: 2 })) === '[1,2]', 'old room lo/hi 1..2 -> [1,2]');
ok(J(levelSet({ mode: 'single', lvl: 2 })) === '[2]', 'old single 2 -> [2]');
ok(J(levelSet({ mode: 'ceiling', lvl: 1 })) === '[0,1]', 'old ceiling 1 -> [0,1]');
ok(J(levelSet({ levels: [0, 2], min: 0, max: 2 })) === '[0,2]', 'levels wins over min/max');
const LVN = [{ ru: 'Нежно', en: 'Gentle' }, { ru: 'Тепло', en: 'Warm' }, { ru: 'Смело', en: 'Bold' }];
ok(levelsSummary(LVN, [0, 1, 2]) === 'Все уровни по нарастающей', 'summary all');
ok(levelsSummary(LVN, [2]) === 'Только «Смело»', 'summary only Smelo');
ok(levelsSummary(LVN, [1, 2]) === 'Тепло и Смело, по нарастающей', 'summary Teplo + Smelo');
ok(levelsSummary(LVN, [0, 2]) === 'Нежно и Смело, по нарастающей', 'summary Nezhno + Smelo');
ok(levelsSummary(LVN, [0, 1]) === 'Нежно и Тепло, по нарастающей', 'summary Nezhno + Teplo');
ok(J(normLevels(LVN.concat([{ ru: 'Горячо', locked: true }]), [0, 3])) === '[0]', 'locked level ignored in selection');
ok(![levelsSummary(LVN, [0, 1, 2]), levelsSummary(LVN, [1, 2])].some(x => x.includes('\u2014')), 'summary has no em-dash');
const subsets = [[0], [1], [2], [0, 1], [1, 2], [0, 2], [0, 1, 2]];
const inSet = (d, set) => d.cards.every(c => set.includes(LEVELS.indexOf(c.level)));
for (const set of subsets) for (const len of [12, 20, 30]) {
  const sel = { levels: set, min: set[0], max: set[set.length - 1] };
  const d = buildSessionDeck({ cards, len, sel, answers: null });
  const label = 'set [' + set + '] skip ' + len;
  checkDeck(d, len, label);
  ok(inSet(d, set), label + ' stays in chosen levels: ' + seq(d.cards));
  ok(nonDec(d), label + ' ascending by level: ' + seq(d.cards));
  ok(LEVELS.indexOf(d.cards[0].level) === set[0], label + ' starts at lowest chosen level');
  ok(J(d.levels) === J(set), label + ' reports chosen levels');
  if (set.length === 1) ok(d.cards.every(c => LEVELS.indexOf(c.level) === set[0]), label + ' single level only');
  else for (const lv of set) ok(d.cards.some(c => LEVELS.indexOf(c.level) === lv), label + ' uses level ' + lv + ': ' + seq(d.cards));
  if (set.length > 1 && len === 20) console.log(label, seq(d.cards));
  const surveySets2 = [
    ['all want', [fill('want'), fill('want')]],
    ['want+maybe', [fill('want'), fill('maybe')]],
    ['few matches', [(() => { const a = fill('no'); a[2] = 'want'; a[6] = 'maybe'; return a; })(), (() => { const b = fill('no'); b[2] = 'maybe'; return b; })()]],
    ['zero matches', [fill('no'), fill('no')]],
    ['almost all vetoed', [(() => { const a = fill('no'); a[5] = 'want'; return a; })(), fill('no')]],
  ];
  for (const [nm, ans] of surveySets2) {
    const ds = buildSessionDeck({ cards, len, sel, answers: ans });
    const l2 = label.replace('skip', 'survey ' + nm);
    checkDeck(ds, len, l2);
    ok(inSet(ds, set), l2 + ' stays in chosen levels (layer ' + ds.layer + '): ' + seq(ds.cards));
    if (nm === 'zero matches') ok(ds.layer === 4, l2 + ' -> layer 4');
    if (nm === 'zero matches') ok(ds.cards.every(c => LEVELS.indexOf(c.level) === set[0]), l2 + ' fallback uses softest chosen level');
    if (set.length === 1) ok(ds.cards.every(c => LEVELS.indexOf(c.level) === set[0]), l2 + ' single level only');
  }
}
// non-adjacent [0, 2] never contains Teplo
for (const len of [12, 20, 30]) {
  const d = buildSessionDeck({ cards, len, sel: { levels: [0, 2] }, answers: null });
  ok(!d.cards.some(c => c.level === 'teplo'), 'set [0,2] has no Teplo cards, len ' + len);
}
// subset stress with survey
{
  let badS = 0;
  for (let k = 0; k < 1500; k++) {
    const r = () => ['want', 'maybe', 'no'][Math.floor(Math.random() * 3)];
    const a = THEMES.map(r), b = THEMES.map(r);
    const set = subsets[k % subsets.length], len = [12, 20, 30][k % 3];
    const d = buildSessionDeck({ cards, len, sel: { levels: set }, answers: k % 7 === 0 ? null : [a, b] });
    if (d.cards.length !== len || new Set(d.cards.map(c => c.id)).size !== len) badS++;
    if (!inSet(d, set)) badS++;
  }
  ok(badS === 0, 'subset stress failures ' + badS);
}


// ---------- long / heavy cards: cap, spacing, light start ----------
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
{
  const long = free.filter(isLongCard);
  const byL = {};
  long.forEach(c => byL[c.level] = (byL[c.level] || 0) + 1);
  console.log('long cards', long.length, byL, long.map(c => c.id).join(' '));
  ok(typeof isLongCard === 'function', 'isLongCard exported');
  ok(long.length >= 20, 'long set is not tiny (' + long.length + ')');
  ok(free.filter(c => c.timer_sec != null && c.timer_sec >= 300).every(isLongCard), 'every timer >= 300 is long');
  ok(!free.some(c => c.timer_sec != null && c.timer_sec < 300 && c.timer_sec >= 60 && isLongCard(c) && !/(пять|десять|пятнадцать|полчаса|душ|ванн|ночь без слов|место на ночь|приготовь комнату|под дверью|спрячьте дома записки|через три минуты поменяйтесь)/i.test(c.text_ru)), 'short timers are not long unless the text is a long scenario');
  const must = ['s-019', 's-021', 's-022', 's-026', 's-034', 's-036', 's-066', 's-075', 's-076', 's-079', 's-089', 'n-085'];
  for (const id of must) {
    const c = free.find(x => x.id === id);
    ok(c && isLongCard(c), 'required long card ' + id);
  }
  const quick = ['n-001', 'n-003', 'n-015', 'n-018', 'n-023', 'n-025', 'n-093', 't-001', 't-003', 't-023'];
  for (const id of quick) {
    const c = free.find(x => x.id === id);
    ok(c && !isLongCard(c), 'quick card is not long ' + id);
  }
  ok(maxLongCards(12) === 1 && maxLongCards(20) === 2 && maxLongCards(30) === 2, 'maxLong 1 / 2 / 2');

  const cases = [
    ['skip', null, { levels: [0, 1, 2] }],
    ['all want', [fill('want'), fill('want')], { levels: [0, 1, 2] }],
    ['smelo skip', null, { levels: [2] }],
    ['smelo all want', [fill('want'), fill('want')], { levels: [2] }],
  ];
  let sessions = 0, over = 0, close = 0, early = 0, short = 0, sawLong = 0;
  const hist = {};
  for (const len of [12, 20, 30]) {
    for (const [nm, ans, sel] of cases) {
      for (let seed = 1; seed <= 250; seed++) {
        const d = buildSessionDeck({ cards, len, sel, answers: ans, random: mulberry32(seed * 997 + len * 13 + nm.length) });
        sessions++;
        const label = nm + ' len' + len + ' seed' + seed;
        if (d.cards.length !== len || new Set(d.cards.map(c => c.id)).size !== len) { short++; ok(false, label + ' length/duplicates'); }
        if (sel.levels.length === 1) ok(d.cards.every(c => c.level === 'smelo'), label + ' smelo only');
        const idx = d.cards.map((c, i) => isLongCard(c) ? i : -1).filter(i => i >= 0);
        hist[idx.length] = (hist[idx.length] || 0) + 1;
        if (idx.length) sawLong++;
        if (idx.length > maxLongCards(len)) { over++; ok(false, label + ' long count ' + idx.length + ' > ' + maxLongCards(len)); }
        for (let i = 1; i < idx.length; i++) {
          if (idx[i] - idx[i - 1] < 5) { close++; ok(false, label + ' long cards too close ' + idx.join(',')); }
        }
        const nonLongExist = d.cards.some(c => !isLongCard(c));
        if (nonLongExist && idx.some(i => i < 3)) { early++; ok(false, label + ' long card in first 3: ' + idx.join(',')); }
      }
    }
  }
  ok(over === 0, 'long cap held in ' + sessions + ' sessions, over ' + over);
  ok(close === 0, 'long cards spaced by at least 4 others, close ' + close);
  ok(early === 0, 'no long card in first 3 slots, early ' + early);
  ok(short === 0, 'length preserved, short ' + short);
  ok(sawLong > 0, 'some sessions still include a long card (' + sawLong + ')');
  console.log('long-card sessions', sessions, 'with >=1 long', sawLong, 'count histogram', hist);

  // narrow pool: almost only long cards, length must still be reached
  const longOnly = long.slice();
  const tiny = longOnly.concat(free.filter(c => !isLongCard(c)).slice(0, 2));
  for (const len of [12, 20, 30]) {
    const d = buildSessionDeck({ cards: tiny, len, sel: { levels: [0, 1, 2] }, answers: null, random: mulberry32(7) });
    ok(d.cards.length === Math.min(len, tiny.length) || d.cards.length === len, 'narrow pool len ' + len + ' got ' + d.cards.length);
    ok(d.cards.length === len, 'narrow pool still fills ' + len + ', got ' + d.cards.length);
    ok(new Set(d.cards.map(c => c.id)).size === d.cards.length, 'narrow pool no duplicates len ' + len);
  }
}

console.log(fails ? 'FAILED ' + fails + ' of ' + checks : 'ALL OK (' + checks + ' checks)');
process.exit(fails ? 1 : 0);
