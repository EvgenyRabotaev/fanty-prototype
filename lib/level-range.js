/* YesYes · level checkboxes ("Нежно ✓ · Тепло ✓ · Смело ✓") for the evening setup.
   Each level is a separate checkbox button: tap to turn that level on or off.
   At least one level always stays on (tapping the last checked level does nothing).
   Any non-empty subset is allowed, e.g. only Смело, Тепло + Смело, Нежно + Смело, or all three rising.
   Works on any list of levels (now Нежно, Тепло, Смело; later a 4th paid level can be added,
   with locked: true it shows a lock instead of a checkbox and cannot be chosen). Value is a sorted list of level indexes.
   Used on the one-phone setup screen (lib/legacy-app.js) and in the two-phone room (lib/room.js). */

var LOCK_SVG = '<svg class="lvlcheck-lock" viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" focusable="false"><path fill="currentColor" d="M17 9V7a5 5 0 0 0-10 0v2H5v12h14V9h-2zm-8-2a3 3 0 0 1 6 0v2H9V7zm4 9.7V18h-2v-1.3a1.5 1.5 0 1 1 2 0z"/></svg>';
var CHECK_SVG = '<svg class="lvlcheck-tick" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function openIdx(levels) { var out = []; for (var i = 0; i < levels.length; i++) if (!levels[i].locked) out.push(i); return out; }

/* normalize any value (array of indexes, or nothing) to a sorted non-empty list of open level indexes */
export function normLevels(levels, sel) {
  var open = openIdx(levels), out = [];
  if (Array.isArray(sel)) sel.forEach(function (v) { var i = Math.round(+v); if (open.indexOf(i) >= 0 && out.indexOf(i) < 0) out.push(i); });
  if (!out.length) out = open.slice();
  return out.sort(function (a, b) { return a - b; });
}

/* short summary line under the buttons */
export function levelsSummary(levels, sel, en) {
  var set = normLevels(levels, sel), open = openIdx(levels);
  var nm = function (i) { return en ? levels[i].en : levels[i].ru; };
  if (set.length === 1) return (en ? 'Only "' : 'Только «') + nm(set[0]) + (en ? '"' : '»');
  var all = set.length === open.length;
  if (all && set.length > 1) return en ? 'All levels, rising' : 'Все уровни по нарастающей';
  var names = set.map(nm);
  var joined = names.slice(0, -1).join(', ') + (en ? ' and ' : ' и ') + names[names.length - 1];
  return joined + (en ? ', rising' : ', по нарастающей');
}

/* longer explanation (kept for callers that show a hint) */
export function levelsHint(levels, sel, en) {
  var set = normLevels(levels, sel);
  var nm = function (i) { return en ? levels[i].en : levels[i].ru; };
  var tail = en ? ' Skipping is always free.' : ' Пропускать можно без штрафа.';
  if (set.length === 1) return (en ? 'The deck has only "' + nm(set[0]) + '" cards.' : 'В колоде будут только карточки уровня «' + nm(set[0]) + '».') + tail;
  var names = set.map(function (i) { return '«' + nm(i) + '»'; });
  if (en) names = set.map(function (i) { return '"' + nm(i) + '"'; });
  var joined = names.slice(0, -1).join(', ') + (en ? ' and ' : ' и ') + names[names.length - 1];
  if (set[0] === 0) return (en ? 'The evening starts gently and rises through ' + joined + '.' : 'Вечер начнётся нежно и будет подниматься по уровням ' + joined + '.') + tail;
  return (en ? 'The deck has only levels ' + joined + ', rising.' : 'В колоде будут только уровни ' + joined + ', по нарастающей.') + tail;
}

/**
 * Mount (or refresh) the checkbox buttons inside el.
 * o: { levels:[{ru,en,locked}], selected:[..], en, disabled, readOnlyNote, onChange(selected) }
 */
export function mountLevelChecks(el, o) {
  if (!el) return;
  var levels = o.levels, n = levels.length;
  var st = el._lc;
  if (!st || st.n !== n || st.v !== 3) {
    st = el._lc = { n: n, v: 3 };
    el._lr = null;
    el.className = el.className.replace(/\b(lvlrange|lvlseg|lvlchecks|dragging|same|ro)\b/g, '').replace(/\s+/g, ' ').trim();
    el.classList.add('lvlchecks');
    el.setAttribute('role', 'group');
    el.removeAttribute('data-min'); el.removeAttribute('data-max');
    el.innerHTML =
      '<div class="lvlchecks-head"><span class="lenlab lvlchecks-title"></span></div>' +
      '<div class="lvlchecks-row" style="--n:' + n + '">' +
        levels.map(function (l, i) {
          return '<button type="button" class="lvlcheck" role="checkbox" data-lvl="' + i + '">' +
            '<span class="lvlcheck-box" aria-hidden="true">' + CHECK_SVG + '</span>' +
            '<span class="lvlcheck-name"></span></button>';
        }).join('') +
      '</div>' +
      '<p class="lvlchecks-sum" aria-live="polite"></p>' +
      '<p class="lvlchecks-tip"></p>';
    bind(el, st);
  }
  st.o = o; st.levels = levels; st.en = !!o.en;
  st.sel = normLevels(levels, o.selected);
  el.classList.toggle('ro', !!o.disabled);
  paint(el, st);
}

function paint(el, st) {
  var levels = st.levels, en = st.en, sel = st.sel, dis = !!(st.o && st.o.disabled);
  var q = function (s) { return el.querySelector(s); };
  var nm = function (i) { return en ? levels[i].en : levels[i].ru; };
  var note = st.o && st.o.readOnlyNote ? ' · ' + st.o.readOnlyNote : '';
  q('.lvlchecks-title').textContent = (en ? 'Evening levels' : 'Уровни вечера') + note;
  var sum = levelsSummary(levels, sel, en);
  q('.lvlchecks-sum').textContent = sum;
  el.setAttribute('data-levels', sel.join(','));
  el.setAttribute('aria-label', (en ? 'Evening levels: ' : 'Уровни вечера: ') + sum);
  [].slice.call(el.querySelectorAll('.lvlcheck')).forEach(function (b, i) {
    var locked = !!levels[i].locked, on = !locked && sel.indexOf(i) >= 0;
    var box = b.querySelector('.lvlcheck-box');
    if (locked && !box.querySelector('.lvlcheck-lock')) box.innerHTML = LOCK_SVG;
    if (!locked && !box.querySelector('.lvlcheck-tick')) box.innerHTML = CHECK_SVG;
    b.querySelector('.lvlcheck-name').textContent = nm(i);
    b.disabled = dis || locked;
    b.classList.toggle('on', on);
    b.classList.toggle('locked', locked);
    b.setAttribute('aria-checked', on ? 'true' : 'false');
    b.setAttribute('aria-label', nm(i) + (locked ? (en ? ' (locked)' : ' (закрыт)') : ''));
    if (locked) b.title = en ? 'Coming soon' : 'Скоро'; else b.removeAttribute('title');
  });
  var tip = q('.lvlchecks-tip');
  tip.textContent = dis
    ? (en ? 'Chosen by the room creator.' : 'Выбирает создатель комнаты.')
    : (en ? 'Tap a level to turn it on or off. At least one stays on.' : 'Нажимайте на уровни, чтобы включить или выключить. Хотя бы один остаётся включён.');
}

function toggle(el, st, i) {
  if (st.o && st.o.disabled) return;
  if (i < 0 || i >= st.n || st.levels[i].locked) return;
  var sel = st.sel.slice(), at = sel.indexOf(i);
  if (at >= 0) {
    if (sel.length === 1) { // never uncheck the last remaining level
      var b = el.querySelector('.lvlcheck[data-lvl="' + i + '"]');
      if (b) { b.classList.remove('keep'); void b.offsetWidth; b.classList.add('keep'); }
      return;
    }
    sel.splice(at, 1);
  } else sel.push(i);
  st.sel = sel.sort(function (a, b) { return a - b; });
  paint(el, st);
  if (st.o && st.o.onChange) st.o.onChange(st.sel.slice());
}

function bind(el, st) {
  el.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.lvlcheck');
    if (!b || !el.contains(b)) return;
    toggle(el, st, +b.dataset.lvl);
  });
  el.addEventListener('keydown', function (e) {
    var dir = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : 0;
    if (!dir) return;
    var b = e.target.closest && e.target.closest('.lvlcheck'); if (!b) return;
    var btns = [].slice.call(el.querySelectorAll('.lvlcheck')), j = btns.indexOf(b) + dir;
    while (j >= 0 && j < btns.length && btns[j].disabled && btns[j].classList.contains('locked')) j += dir;
    if (j < 0 || j >= btns.length) return;
    e.preventDefault(); btns[j].focus();
  });
}

/* compatibility aliases for the previous segmented-bar API */
export var mountLevelRange = mountLevelChecks;
export var rangeHint = levelsHint;
