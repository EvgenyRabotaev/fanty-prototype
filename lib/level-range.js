/* YesYes · level range as a segmented bar ("Нежно · Тепло · Смело") for the evening setup.
   Tap a segment to pick only that level; tap it again to return to all levels rising.
   Press on one segment and drag to another to pick a rising range.
   Works on any list of levels (now Нежно, Тепло, Смело; later a 4th paid level can be added,
   with locked: true it shows a lock and cannot be chosen). Value is a range [lo, hi].
   Used on the one-phone setup screen (lib/legacy-app.js) and in the two-phone room (lib/room.js). */

var PTR_CLICK = false; // module-level: the room re-creates the control between pointerup and the delayed click

var LOCK_SVG = '<svg class="lvlrange-lock" viewBox="0 0 24 24" width="13" height="13" aria-hidden="true" focusable="false"><path fill="currentColor" d="M17 9V7a5 5 0 0 0-10 0v2H5v12h14V9h-2zm-8-2a3 3 0 0 1 6 0v2H9V7zm4 9.7V18h-2v-1.3a1.5 1.5 0 1 1 2 0z"/></svg>';

function clampIdx(v, n) { v = Math.round(+v); if (!isFinite(v)) v = 0; return Math.max(0, Math.min(n - 1, v)); }

export function rangeCaption(levels, lo, hi, en) {
  var nm = function (i) { return en ? levels[i].en : levels[i].ru; };
  if (lo === hi) return (en ? 'Only "' : 'Только «') + nm(lo) + (en ? '"' : '»');
  return (en ? 'Rising · ' : 'По нарастающей · ') + nm(lo) + ' → ' + nm(hi);
}

export function rangeHint(levels, lo, hi, en) {
  var nm = function (i) { return en ? levels[i].en : levels[i].ru; };
  var tail = en ? ' Skipping is always free.' : ' Пропускать можно без штрафа.';
  if (lo === hi) return (en ? 'The deck has only "' + nm(lo) + '" cards.' : 'В колоде будут только карточки уровня «' + nm(lo) + '».') + tail;
  if (lo === 0) return (en ? 'The evening starts gently and rises up to "' + nm(hi) + '".' : 'Вечер начнётся нежно и будет подниматься до «' + nm(hi) + '».') + tail;
  return (en ? 'The deck has only levels from "' + nm(lo) + '" to "' + nm(hi) + '", rising.' : 'В колоде будут только уровни от «' + nm(lo) + '» до «' + nm(hi) + '», по нарастающей.') + tail;
}

/**
 * Mount (or refresh) the segmented bar inside el.
 * o: { levels:[{ru,en,locked}], lo, hi, en, disabled, readOnlyNote, onChange(lo, hi) }
 */
export function mountLevelRange(el, o) {
  if (!el) return;
  var levels = o.levels, n = levels.length, en = !!o.en;
  var lastOpen = n - 1; while (lastOpen > 0 && levels[lastOpen].locked) lastOpen--;
  var st = el._lr;
  if (!st || st.n !== n || st.v !== 2) {
    st = el._lr = { n: n, v: 2, drag: null };
    el.classList.add('lvlrange', 'lvlseg');
    el.setAttribute('role', 'group');
    el.innerHTML =
      '<div class="lvlrange-head"><span class="lenlab lvlrange-title"></span>' +
        '<span class="lvlrange-right"><span class="lvlrange-badge" aria-live="polite"></span></span></div>' +
      '<div class="lvlrange-bar">' +
        '<div class="lvlrange-hl" aria-hidden="true"></div>' +
        levels.map(function (l, i) { return '<button type="button" class="lvlrange-seg" data-seg="' + i + '"><span class="lvlrange-name"></span></button>'; }).join('') +
      '</div>' +
      '<p class="lvlrange-tip"></p>' +
      '<div class="lvlrange-foot"><button type="button" class="lvlrange-all"></button></div>';
    bind(el, st);
  }
  st.o = o; st.levels = levels; st.lastOpen = lastOpen; st.en = en;
  st.lo = clampIdx(o.lo == null ? 0 : o.lo, n); st.hi = clampIdx(o.hi == null ? lastOpen : o.hi, n);
  if (st.lo > lastOpen) st.lo = lastOpen; if (st.hi > lastOpen) st.hi = lastOpen;
  if (st.lo > st.hi) { var t = st.lo; st.lo = st.hi; st.hi = t; }
  el.classList.toggle('ro', !!o.disabled);
  paint(el, st);
}

function paint(el, st) {
  var n = st.n, levels = st.levels, en = st.en, lo = st.lo, hi = st.hi, dis = !!(st.o && st.o.disabled);
  var q = function (s) { return el.querySelector(s); };
  var nm = function (i) { return en ? levels[i].en : levels[i].ru; };
  q('.lvlrange-title').textContent = (en ? 'Evening level' : 'Уровень вечера') + (st.o && st.o.readOnlyNote ? ' · ' + st.o.readOnlyNote : '');
  q('.lvlrange-badge').textContent = rangeCaption(levels, lo, hi, en);
  el.setAttribute('data-min', String(lo)); el.setAttribute('data-max', String(hi));
  el.setAttribute('aria-label', (en ? 'Evening level: ' : 'Уровень вечера: ') + rangeCaption(levels, lo, hi, en));
  var bar = q('.lvlrange-bar');
  bar.style.setProperty('--n', n); bar.style.setProperty('--lo', lo); bar.style.setProperty('--hi', hi);
  el.classList.toggle('same', lo === hi);
  [].slice.call(el.querySelectorAll('.lvlrange-seg')).forEach(function (b, i) {
    var locked = !!levels[i].locked, on = i >= lo && i <= hi;
    b.querySelector('.lvlrange-name').innerHTML = '';
    b.querySelector('.lvlrange-name').textContent = nm(i);
    if (locked) b.querySelector('.lvlrange-name').insertAdjacentHTML('beforeend', LOCK_SVG);
    b.disabled = dis || locked;
    b.classList.toggle('in', on);
    b.classList.toggle('locked', locked);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.setAttribute('aria-label', nm(i) + (locked ? (en ? ' (locked)' : ' (закрыт)') : ''));
    b.title = locked ? '' : (en ? 'Tap for only this level, drag to pick a range' : 'Нажмите, чтобы выбрать только этот уровень, проведите, чтобы выбрать несколько');
  });
  var all = q('.lvlrange-all'), full = lo === 0 && hi === st.lastOpen;
  all.textContent = en ? 'All, rising' : 'Все по нарастающей';
  all.hidden = full || dis;
  all.disabled = dis;
  var tip = q('.lvlrange-tip');
  tip.textContent = dis
    ? (en ? 'Chosen by the room creator.' : 'Выбирает создатель комнаты.')
    : (en ? 'Tap a level or drag across to pick several, rising' : 'Нажмите на уровень или проведите по нужным');
}

function notify(st) { if (st.o && st.o.onChange) st.o.onChange(st.lo, st.hi); }

function commit(el, st, lo, hi, silent) {
  lo = clampIdx(lo, st.n); hi = clampIdx(hi, st.n);
  if (lo > st.lastOpen) lo = st.lastOpen; if (hi > st.lastOpen) hi = st.lastOpen;
  if (lo > hi) return;
  var changed = lo !== st.lo || hi !== st.hi;
  st.lo = lo; st.hi = hi; paint(el, st);
  if (silent) { if (changed && st.drag) st.drag.changed = true; return; }
  if (changed) notify(st);
}

function bind(el, st) {
  var bar = el.querySelector('.lvlrange-bar');
  function lockedAt(i) { return i < 0 || i >= st.n || !!st.levels[i].locked || i > st.lastOpen; }
  function segFromX(x) {
    var segs = bar.querySelectorAll('.lvlrange-seg');
    if (!segs.length) return 0;
    var best = 0;
    for (var i = 0; i < segs.length; i++) {
      var r = segs[i].getBoundingClientRect();
      if (x >= r.left && x <= r.right) return i;
      if (x > r.right) best = i;
    }
    var first = segs[0].getBoundingClientRect();
    return x < first.left ? 0 : best;
  }
  function segOf(target) {
    var s = target && target.closest && target.closest('.lvlrange-seg');
    return s && bar.contains(s) ? +s.dataset.seg : -1;
  }
  bar.addEventListener('pointerdown', function (e) {
    if (st.o && st.o.disabled) return;
    if (e.button != null && e.button !== 0) return;
    var a = segOf(e.target); if (a < 0) a = segFromX(e.clientX);
    if (lockedAt(a)) return;
    PTR_CLICK = false;
    st.drag = { id: e.pointerId, a: a, b: a, moved: false, changed: false, x0: e.clientX };
    try { bar.setPointerCapture(e.pointerId); } catch (err) {}
    el.classList.add('dragging');
  });
  bar.addEventListener('pointermove', function (e) {
    var d = st.drag; if (!d || d.id !== e.pointerId) return;
    var b = segFromX(e.clientX);
    if (lockedAt(b)) return;
    if (b !== d.a) d.moved = true;
    if (!d.moved || b === d.b) return;
    d.b = b;
    commit(el, st, Math.min(d.a, b), Math.max(d.a, b), true); // live preview, notify on release
    e.preventDefault();
  });
  function up(e, cancelled) {
    var d = st.drag; if (!d || (e.pointerId != null && d.id !== e.pointerId)) return;
    st.drag = null; el.classList.remove('dragging');
    try { bar.releasePointerCapture(d.id); } catch (err) {}
    if (cancelled) { if (d.changed) notify(st); return; }
    if (d.moved) {
      if (d.changed) notify(st);
    } else {
      var i = d.a;
      if (st.lo === i && st.hi === i) commit(el, st, 0, st.lastOpen);
      else commit(el, st, i, i);
    }
    PTR_CLICK = true; // the click generated by this pointer tap/drag must not toggle again
  }
  bar.addEventListener('pointerup', function (e) { up(e, false); });
  bar.addEventListener('pointercancel', function (e) { up(e, true); });
  // keyboard activation (Enter / Space) and assistive clicks
  bar.addEventListener('click', function (e) {
    if (PTR_CLICK) { PTR_CLICK = false; return; } // click that follows a pointer tap/drag is already handled in pointerup
    if (st.o && st.o.disabled) return;
    var i = segOf(e.target); if (i < 0 || lockedAt(i)) return;
    if (st.lo === i && st.hi === i) commit(el, st, 0, st.lastOpen); else commit(el, st, i, i);
  });
  bar.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') PTR_CLICK = false;
    if (st.o && st.o.disabled) return;
    var dir = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
    if (!dir) return;
    var i = segOf(e.target); if (i < 0) return;
    var j = i + dir; while (j >= 0 && j <= st.lastOpen && lockedAt(j)) j += dir;
    if (j < 0 || j > st.lastOpen) return;
    e.preventDefault();
    var segs = bar.querySelectorAll('.lvlrange-seg'); if (segs[j]) segs[j].focus();
  });
  el.addEventListener('click', function (e) {
    if (st.o && st.o.disabled) return;
    if (e.target.closest && e.target.closest('.lvlrange-all')) commit(el, st, 0, st.lastOpen);
  });
}
