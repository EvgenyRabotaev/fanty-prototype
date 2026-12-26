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
  { id: 'flirt', ru: 'Флирт и темп', i: '😉', q: 'Хотите флирт, шёпот, дразнилки и чуть больше темпа?', tags: ['флирт', 'дразнилки', 'шёпот', 'флирт без продолжения', 'лёгкое раздевание'] },
  { id: 'surprise', ru: 'Спонтанные сюрпризы', i: '🎁', q: 'Хотите спонтанные сюрпризы, весёлые задания и новый опыт?', tags: ['сюрприз', 'новый опыт', 'весёлые задания', 'фото вместе', 'фотосессия для двоих'] },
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

/* planned level index for position p of n: first third gentle, then rises to the ceiling; single = fixed level */
export function plannedLevel(p, n, sel) {
  if (sel && sel.mode === 'single') return sel.lvl;
  var top = sel ? sel.lvl : LEVELS.length - 1;
  var w = Math.round(n / 3); if (p < w) return 0;
  return Math.min(top, Math.ceil((p - w + 1) * top / Math.max(1, n - w)));
}

function levelOrder(want, top, single) {
  if (single) return [want];
  var order = [want], k;
  for (k = 1; k < LEVELS.length; k++) { if (want - k >= 0) order.push(want - k); if (want + k <= top) order.push(want + k); }
  return order;
}

/**
 * Build an ordered session deck.
 * opts: { cards, len, sel:{mode:'ceiling'|'single', lvl}, answers:[a,b] | null (survey skipped), random }
 * returns { cards, layer, note, counts }
 *   layer 0 = survey skipped, 1 = mutual Да, 2 = Да/Может быть, 3 = any non-Нет, 4 = warm base deck
 */
export function buildSessionDeck(opts) {
  var rnd = opts.random || Math.random;
  var len = LENGTHS.indexOf(+opts.len) >= 0 ? +opts.len : DEFAULT_LEN;
  var sel = opts.sel || { mode: 'ceiling', lvl: LEVELS.length - 1 };
  var top = sel.mode === 'single' ? LEVELS.length - 1 : sel.lvl;
  var all = freeCards(opts.cards);
  var inScope = function (c) { var li = LEVELS.indexOf(c.level); return sel.mode === 'single' ? li === sel.lvl : li <= top; };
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
    // base: warm gentle cards whose theme nobody marked «Нет»; if the chosen scope has none, widen to all warm free cards
    var notVeto = function (c) { var t = themeOf(c); return !t || layers.veto.indexOf(t) < 0; };
    var warm = function (c) { return c.level === 'nezhno' && (c.seo_ok || BASE_TAGS.indexOf(c.survey_tag) >= 0); };
    var base = all.filter(function (c) { return warm(c) && notVeto(c); });
    if (base.length < len) base = base.concat(all.filter(function (c) { return c.level === 'nezhno' && notVeto(c) && base.indexOf(c) < 0; }));
    if (base.length < len) base = base.concat(p3.filter(function (c) { return base.indexOf(c) < 0; }));
    // absolute safety net: never dead-end, even if almost every theme was vetoed
    if (base.length < len) base = base.concat(all.filter(function (c) { return c.level === 'nezhno' && base.indexOf(c) < 0; }));
    if (base.length < len) base = base.concat(all.filter(function (c) { return base.indexOf(c) < 0; }));
    pools = [p1, p2, p3, base];
    layer = 4;
    for (var k = 0; k < 3; k++) { if (pools[k].length >= len) { layer = k + 1; break; } }
    if (layer === 4 && p3.length >= len) layer = 3;
  }

  var active = layer === 0 ? pools[0] : pools[layer - 1];
  // for layer 4 prefer keeping the allowed non-veto cards first, then top up with base cards
  var shuffledActive = shuffle(active, rnd);
  var used = {}, deck = [];
  var baseMode = layer === 4;
  for (var p = 0; p < len; p++) {
    var want = baseMode ? 0 : plannedLevel(p, len, sel);
    var order = levelOrder(want, top, sel.mode === 'single' && !baseMode);
    var pick = null, o, q;
    for (o = 0; o < order.length && !pick; o++) {
      for (q = 0; q < shuffledActive.length; q++) { var c = shuffledActive[q]; if (!used[c.id] && LEVELS.indexOf(c.level) === order[o]) { pick = c; break; } }
    }
    if (!pick && baseMode) { for (q = 0; q < shuffledActive.length; q++) { if (!used[shuffledActive[q].id]) { pick = shuffledActive[q]; break; } } }
    if (!pick) { // pool ran dry for this level: relax to the next layer
      for (var L = Math.max(layer, 1); L < pools.length && !pick; L++) {
        var extra = shuffle(pools[L], rnd);
        for (q = 0; q < extra.length; q++) { if (!used[extra[q].id]) { pick = extra[q]; break; } }
      }
    }
    if (!pick) { var rest = shuffle(all, rnd); for (q = 0; q < rest.length; q++) { if (!used[rest[q].id]) { pick = rest[q]; break; } } }
    if (!pick) break;
    used[pick.id] = 1; deck.push(pick);
  }
  return { cards: deck, layer: layer, note: NOTES[layer] || '', layers: layers };
}
