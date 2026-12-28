/* YesYes · session deck builder (Stage 1, free version: Нежно -> Тепло -> Смело).
   Pure functions, no DOM: used by the game (lib/legacy-app.js), the two-phone room host (lib/room.js)
   and the unit test (scripts/test_deck_builder.mjs). */

export var LEVELS = ['nezhno', 'teplo', 'smelo'];
export var LENGTHS = [12, 20, 30];
export var DEFAULT_LEN = 20;

/* 9 sensual / playful themes mapped to existing card survey_tag values */
export var THEMES = [
  { id: 'touch', ru: 'Нежные прикосновения', i: '🤲', q: 'Хотите нежные прикосновения, объятия и просто быть рядом?', tags: ['прикосновения', 'объятия', 'держать за руки', 'тишина рядом', 'забота'] },
  { id: 'massage', ru: 'Массаж', i: '💆', q: 'Хотите делать друг другу массаж - руки, плечи, спина, ноги?', tags: ['массаж рук', 'массаж плеч и спины', 'массаж ног'] },
  { id: 'talk', ru: 'Разговоры и признания', i: '💬', q: 'Хотите тёплые разговоры, воспоминания и признания друг другу?', tags: ['разговоры о нас', 'воспоминания', 'благодарности', 'комплименты', 'планы на двоих', 'записки и послания'] },
  { id: 'kisses', ru: 'Поцелуи', i: '💋', q: 'Хотите больше поцелуев - долгих и медленных?', tags: ['поцелуи'] },
  { id: 'eyes', ru: 'Игры с глазами и доверие', i: '👀', q: 'Хотите игры с взглядом и угадайки о вас двоих?', tags: ['игры взглядами', 'угадайки о нас'] },
  { id: 'dance', ru: 'Танец вдвоём', i: '💃', q: 'Хотите потанцевать вдвоём - медленно и близко?', tags: ['медленный танец', 'танец'] },
  { id: 'flirt', ru: 'Флирт', i: '😉', q: 'Хотите флирт, шёпот и дразнилки?', tags: ['флирт', 'дразнилки', 'шёпот', 'флирт без продолжения', 'лёгкое раздевание'] },
  { id: 'surprise', ru: 'Новый опыт вдвоём', i: '✨', q: 'Хотите попробовать новый опыт, весёлые задания и игры вдвоём?', tags: ['сюрприз', 'новый опыт', 'весёлые задания', 'фото вместе', 'фотосессия для двоих'] },
  { id: 'role', ru: 'Ролевые и фантазии', i: '🎭', q: 'Хотите ролевые сценки, фантазии и смелые желания?', tags: ['фантазии', 'тайное желание', 'долгая ролевая', 'приказы', 'смелые места дома'] }
];

var TAG2THEME = {};
THEMES.forEach(function (t) { t.tags.forEach(function (tag) { TAG2THEME[tag] = t.id; }); });
export function themeOf(card) { return TAG2THEME[card.survey_tag] || null; }

/* Stage 1 free deck: classic cards of the three free levels only (valentine / ldr packs are inactive) */
export function isFreeCard(c) { return LEVELS.indexOf(c.level) >= 0 && (c.pack || 'classic') === 'classic'; }
export function freeCards(cards) { return cards.filter(isFreeCard); }

var BASE_TAGS = ['комплименты', 'массаж рук', 'массаж плеч и спины', 'объятия', 'держать за руки', 'благодарности', 'забота', 'прикосновения'];

export var NOTES = {
  2: 'Мы добавили темы, на которые кто-то из вас ответил «может быть», чтобы вечер получился полным.',
  3: 'Мы собрали вечер из тем, против которых никто из вас не был, чтобы колоды хватило на весь вечер.',
  4: 'Мы собрали вечер из тёплых базовых карточек, чтобы он прошёл мягко и спокойно.'
};

/* Long / heavy cards: timed 5+ minutes, or a long scenario written in the text without a timer
   (10-30 minutes, a shared shower, "ночь без слов", "место на ночь", preparing a room or hiding notes).
   They stay in the deck, but one evening gets only a few of them, spaced apart. */
export var LONG_TIMER_SEC = 300;
var LONG_TEXT = [
  /(?:пять|пяти|десят[ьи]|пятнадцат[ьи]|двадцат[ьи]|тридцат[ьи])\s*минут/,
  /минут\s+(?:пять|десять|пятнадцать|двадцать|тридцать)/,
  /пятиминутн|десятиминутн|пятнадцатиминутн/,
  /полчаса/,
  /(?<![а-яё])душ(?![а-яё])/,
  /(?<![а-яё])ванн/,
  /ночь без слов/,
  /место на ночь/,
  /тайно приготовь комнату/,
  /сюрприз под дверью/,
  /спрячьте дома записки/,
  /через три минуты поменяйтесь/
];
export function isLongCard(card) {
  if (!card) return false;
  if (card.timer_sec != null && +card.timer_sec >= LONG_TIMER_SEC) return true;
  var text = String(card.text_ru || '').toLowerCase();
  for (var i = 0; i < LONG_TEXT.length; i++) if (LONG_TEXT[i].test(text)) return true;
  return false;
}
/* At most 1 long card in a 12-card evening, at most 2 in a 20- or 30-card evening. */
export function maxLongCards(len) { return +len <= 12 ? 1 : 2; }
/* At least 4 other cards between two long cards (index distance >= 5), and none in the first 3 slots. */
export var LONG_MIN_GAP = 5;
export var LONG_EARLY_SLOTS = 3;

function shuffle(a, rnd) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }

/* answers: array aligned with THEMES, values 'want' (Да) | 'maybe' (Может быть) | 'no' (Нет); missing = maybe */
function norm(a) { return THEMES.map(function (_, i) { var v = a && (Array.isArray(a) ? a[i] : a[String(i)]); return v === 'want' || v === 'no' ? v : 'maybe'; }); }

export function themeLayers(ansA, ansB) {
  var a = norm(ansA), b = norm(ansB), l1 = [], l2 = [], l3 = [], veto = [];
  THEMES.forEach(function (t, i) {
    var x = a[i], y = b[i];
    if (x === 'no' || y === 'no') { veto.push(t.id); return; }
    l3.push(t.id);
    if (x === 'want' && y === 'want') l1.push(t.id);
    else l2.push(t.id);
  });
  return { l1: l1, l2: l2, l3: l3, veto: veto };
}

/* Level range of the evening: [lo, hi] with 0 <= lo <= hi <= LEVELS.length - 1.
   Accepts the new form { min, max } (or { minLevel, maxLevel }) and the old forms
   { mode:'ceiling', lvl } (= [0, lvl]) and { mode:'single', lvl } (= [lvl, lvl]). */
export function levelRange(sel) {
  var last = LEVELS.length - 1, lo = 0, hi = last;
  if (sel) {
    var mn = sel.min != null ? sel.min : sel.minLevel, mx = sel.max != null ? sel.max : sel.maxLevel;
    if (mn != null || mx != null) { lo = mn != null ? +mn : 0; hi = mx != null ? +mx : last; }
    else if (sel.mode === 'single') { lo = hi = sel.lvl == null ? 0 : +sel.lvl; }
    else if (sel.lvl != null) { hi = +sel.lvl; }
    else if (Array.isArray(sel)) { lo = +sel[0]; hi = +sel[1]; }
  }
  if (!isFinite(lo)) lo = 0; if (!isFinite(hi)) hi = last;
  lo = Math.max(0, Math.min(last, Math.round(lo))); hi = Math.max(0, Math.min(last, Math.round(hi)));
  if (lo > hi) { var t = lo; lo = hi; hi = t; }
  return [lo, hi];
}
/* canonical selection object stored by the UI and synced in rooms */
export function rangeSel(lo, hi) { var r = levelRange({ min: lo, max: hi }); return { min: r[0], max: r[1] }; }

/* Chosen levels of the evening as a sorted, non-empty list of level indexes, e.g. [0, 2] = Нежно + Смело.
   New form: { levels: [..] } (or { levelSet: [..] }), any non-empty subset.
   Without it, old payloads fall back to the range: { min, max } / { minLevel, maxLevel } / { lo, hi } / old mode forms. */
export function levelSet(sel) {
  var last = LEVELS.length - 1, arr = null;
  if (sel && !Array.isArray(sel)) arr = Array.isArray(sel.levels) ? sel.levels : (Array.isArray(sel.levelSet) ? sel.levelSet : null);
  if (arr) {
    var out = [];
    arr.forEach(function (v) { var i = Math.round(+v); if (isFinite(i) && i >= 0 && i <= last && out.indexOf(i) < 0) out.push(i); });
    if (out.length) return out.sort(function (a, b) { return a - b; });
  }
  var src = sel;
  if (sel && !Array.isArray(sel) && sel.min == null && sel.minLevel == null && sel.max == null && sel.maxLevel == null && (sel.lo != null || sel.hi != null)) src = { min: sel.lo, max: sel.hi };
  var r = levelRange(src), set = [];
  for (var k = r[0]; k <= r[1]; k++) set.push(k);
  return set;
}
/* canonical selection object: the set plus min/max (lowest / highest chosen) for older readers */
export function setSel(levels) { var s = levelSet({ levels: levels }); return { levels: s, min: s[0], max: s[s.length - 1] }; }

/* planned level index for position p of n: first third at the lowest chosen level, then rises through the chosen
   levels up to the highest one; a single chosen level = fixed. For a contiguous range this equals the old [lo, hi] plan. */
export function plannedLevel(p, n, sel) {
  var set = levelSet(sel), m = set.length;
  if (m === 1) return set[0];
  var span = m - 1, w = Math.round(n / 3); if (p < w) return set[0];
  return set[Math.min(span, Math.ceil((p - w + 1) * span / Math.max(1, n - w)))];
}

function levelOrder(want, set) {
  var order = [want], k;
  for (k = 1; k < LEVELS.length; k++) { if (set.indexOf(want - k) >= 0) order.push(want - k); if (set.indexOf(want + k) >= 0) order.push(want + k); }
  return order;
}

/**
 * Build an ordered session deck.
 * opts: { cards, len, sel:{levels:[..]} | {min, max} | old {mode:'ceiling'|'single', lvl}, answers:[a,b] | null (survey skipped), random }
 * returns { cards, layer, note, counts }
 *   layer 0 = survey skipped, 1 = mutual Да, 2 = Да/Может быть, 3 = any non-Нет, 4 = warm base deck
 *   Cards always stay inside the chosen levels (any non-empty subset) while they have enough cards.
 */
export function buildSessionDeck(opts) {
  var rnd = opts.random || Math.random;
  var len = LENGTHS.indexOf(+opts.len) >= 0 ? +opts.len : DEFAULT_LEN;
  var sel = opts.sel || { levels: LEVELS.map(function (_, i) { return i; }) };
  var set = levelSet(sel), lo = set[0], hi = set[set.length - 1], single = set.length === 1;
  var chosen = function (li) { return set.indexOf(li) >= 0; };
  var lvlOf = function (c) { return LEVELS.indexOf(c.level); };
  var all = freeCards(opts.cards);
  var inScope = function (c) { return chosen(lvlOf(c)); };
  var scope = all.filter(inScope);

  var pools = [], layer = 0, layers = null;
  if (!opts.answers) {
    pools = [scope];
  } else {
    layers = themeLayers(opts.answers[0], opts.answers[1]);
    var byTheme = function (ids, list) { return list.filter(function (c) { var t = themeOf(c); return t && ids.indexOf(t) >= 0; }); };
    var p1 = byTheme(layers.l1, scope);
    var p2 = byTheme(layers.l1.concat(layers.l2), scope);
    var p3 = byTheme(layers.l3, scope);
    // base: the softest cards of the chosen levels whose theme nobody marked «Нет».
    // The fallback tops up from the chosen levels first, so «Только Смело» never pulls in «Нежно».
    var notVeto = function (c) { var t = themeOf(c); return !t || layers.veto.indexOf(t) < 0; };
    var soft = function (c) { return lvlOf(c) === lo; };
    var warm = function (c) { return soft(c) && (lo !== 0 || c.seo_ok || BASE_TAGS.indexOf(c.survey_tag) >= 0); };
    var base = scope.filter(function (c) { return warm(c) && notVeto(c); });
    if (base.length < len) base = base.concat(scope.filter(function (c) { return soft(c) && notVeto(c) && base.indexOf(c) < 0; }));
    if (base.length < len) base = base.concat(p3.filter(function (c) { return base.indexOf(c) < 0; }));
    // safety net inside the chosen levels: never dead-end, even if almost every theme was vetoed
    if (base.length < len) base = base.concat(scope.filter(function (c) { return soft(c) && base.indexOf(c) < 0; }));
    if (base.length < len) base = base.concat(scope.filter(function (c) { return base.indexOf(c) < 0; }));
    // only if the chosen levels together have fewer cards than the evening length, widen outside them
    if (base.length < len) base = base.concat(all.filter(function (c) { return base.indexOf(c) < 0; }));
    pools = [p1, p2, p3, base];
    layer = 4;
    for (var k = 0; k < 3; k++) { if (pools[k].length >= len) { layer = k + 1; break; } }
    if (layer === 4 && p3.length >= len) layer = 3;
  }

  var active = layer === 0 ? pools[0] : pools[layer - 1];
  var shuffledActive = shuffle(active, rnd);
  var used = {}, deck = [];
  var baseMode = layer === 4;
  var maxLong = maxLongCards(len), longCount = 0, lastLong = -99;
  /* mode 0: cap + spacing + no long card in the first 3 slots
     mode 1: cap only (relax spacing / early slots)
     mode 2: last resort, allow extra long cards so the evening still reaches len */
  function longOk(c, p, mode) {
    if (!isLongCard(c) || mode >= 2) return true;
    if (longCount >= maxLong) return false;
    if (mode >= 1) return true;
    if (p < LONG_EARLY_SLOTS) return false;
    if (longCount > 0 && p - lastLong < LONG_MIN_GAP) return false;
    return true;
  }
  function findPick(p, mode) {
    var want = baseMode ? lo : plannedLevel(p, len, sel);
    var order = single && !baseMode ? [want] : levelOrder(want, set);
    var pick = null, o, q, c;
    for (o = 0; o < order.length && !pick; o++) {
      for (q = 0; q < shuffledActive.length; q++) {
        c = shuffledActive[q];
        if (!used[c.id] && lvlOf(c) === order[o] && longOk(c, p, mode)) { pick = c; break; }
      }
    }
    if (!pick && baseMode) {
      for (q = 0; q < shuffledActive.length; q++) {
        c = shuffledActive[q];
        if (!used[c.id] && longOk(c, p, mode)) { pick = c; break; }
      }
    }
    if (!pick) { // pool ran dry for this level: relax to the next layer, still inside the chosen levels
      for (var L = Math.max(layer, 1); L < pools.length && !pick; L++) {
        var extra = shuffle(pools[L], rnd);
        for (q = 0; q < extra.length; q++) {
          c = extra[q];
          if (!used[c.id] && inScope(c) && longOk(c, p, mode)) { pick = c; break; }
        }
      }
    }
    return pick;
  }
  /* Only when the survey-safe pools have no unused card left: widen to the chosen levels, then to all free cards.
     Same widening as before the long-card cap, so vetoed themes are not pulled in early. */
  function findWide(p, mode) {
    var pick = null, q;
    var inR = shuffle(scope, rnd);
    for (q = 0; q < inR.length; q++) { if (!used[inR[q].id] && longOk(inR[q], p, mode)) { pick = inR[q]; break; } }
    if (!pick) {
      var rest = shuffle(all, rnd);
      for (q = 0; q < rest.length; q++) { if (!used[rest[q].id] && longOk(rest[q], p, mode)) { pick = rest[q]; break; } }
    }
    return pick;
  }
  for (var p = 0; p < len; p++) {
    var pick = findPick(p, 0);
    if (!pick) pick = findPick(p, 1);
    if (!pick) pick = findPick(p, 2);
    if (!pick) pick = findWide(p, 0);
    if (!pick) pick = findWide(p, 1);
    if (!pick) pick = findWide(p, 2);
    if (!pick) break;
    used[pick.id] = 1;
    if (isLongCard(pick)) { longCount++; lastLong = p; }
    deck.push(pick);
  }
  return { cards: deck, layer: layer, note: NOTES[layer] || '', layers: layers, range: [lo, hi], levels: set.slice() };
}
