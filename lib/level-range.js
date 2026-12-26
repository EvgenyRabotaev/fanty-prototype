/* YesYes · level range slider ("От" / "До") for the evening setup.
   Works on any list of levels (now Нежно, Тепло, Смело; later a 4th paid level can be added,
   with locked: true it shows a lock and cannot be chosen). Value is a range [lo, hi].
   Used on the one-phone setup screen (lib/legacy-app.js) and in the two-phone room (lib/room.js). */

var CSS_DONE = false;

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
 * Mount (or refresh) the slider inside el.
 * o: { levels:[{ru,en,locked}], lo, hi, en, disabled, readOnlyNote, onChange(lo, hi) }
 */
export function mountLevelRange(el, o) {
  if (!el) return;
  var levels = o.levels, n = levels.length, en = !!o.en;
  var lastOpen = n - 1; while (lastOpen > 0 && levels[lastOpen].locked) lastOpen--;
  var st = el._lr;
  if (!st || st.n !== n) {
    st = el._lr = { n: n, drag: null };
    el.classList.add('lvlrange');
    el.innerHTML =
      '<div class="lvlrange-head"><span class="lenlab lvlrange-title"></span><span class="lvlrange-badge" aria-live="polite"></span></div>' +
      '<div class="lvlrange-track">' +
        '<div class="lvlrange-rail"></div><div class="lvlrange-fill"></div>' +
        levels.map(function (l, i) { return '<span class="lvlrange-node" data-node="' + i + '" aria-hidden="true"></span>'; }).join('') +
        '<button type="button" class="lvlrange-h lvlrange-min" role="slider" data-h="min"></button>' +
        '<button type="button" class="lvlrange-h lvlrange-max" role="slider" data-h="max"></button>' +
      '</div>' +
      '<div class="lvlrange-labels">' + levels.map(function (l, i) { return '<button type="button" class="lvlrange-lab" data-lab="' + i + '"></button>'; }).join('') + '</div>' +
      '<div class="lvlrange-foot"><button type="button" class="lvlrange-all"></button><span class="lvlrange-ro"></span></div>';
    bind(el, st);
  }
  st.o = o; st.levels = levels; st.lastOpen = lastOpen; st.en = en;
  st.lo = clampIdx(o.lo == null ? 0 : o.lo, n); st.hi = clampIdx(o.hi == null ? lastOpen : o.hi, n);
  if (st.lo > lastOpen) st.lo = lastOpen; if (st.hi > lastOpen) st.hi = lastOpen;
  if (st.lo > st.hi) { var t = st.lo; st.lo = st.hi; st.hi = t; }
  el.classList.toggle('ro', !!o.disabled);
  paint(el, st);
}

function pos(i, n) { return n > 1 ? (i * 100 / (n - 1)) : 50; }

function paint(el, st) {
  var n = st.n, levels = st.levels, en = st.en, lo = st.lo, hi = st.hi, dis = !!(st.o && st.o.disabled);
  var q = function (s) { return el.querySelector(s); };
  q('.lvlrange-title').textContent = (en ? 'Evening level' : 'Уровень вечера') + (st.o && st.o.readOnlyNote ? ' · ' + st.o.readOnlyNote : '');
  q('.lvlrange-badge').textContent = rangeCaption(levels, lo, hi, en);
  var track = q('.lvlrange-track');
  track.style.setProperty('--n', n);
  var fill = q('.lvlrange-fill');
  fill.style.left = pos(lo, n) + '%'; fill.style.width = (pos(hi, n) - pos(lo, n)) + '%';
  el.classList.toggle('same', lo === hi);
  [].slice.call(el.querySelectorAll('.lvlrange-node')).forEach(function (nd, i) {
    nd.style.left = pos(i, n) + '%';
    nd.classList.toggle('in', i >= lo && i <= hi);
    nd.classList.toggle('locked', !!levels[i].locked);
  });
  var nm = function (i) { return en ? levels[i].en : levels[i].ru; };
  [['min', lo], ['max', hi]].forEach(function (p) {
    var h = q('.lvlrange-' + p[0]);
    h.style.left = pos(p[1], n) + '%';
    h.disabled = dis;
    h.setAttribute('aria-label', p[0] === 'min' ? (en ? 'From level' : 'От уровня') : (en ? 'To level' : 'До уровня'));
    h.setAttribute('aria-valuemin', '0'); h.setAttribute('aria-valuemax', String(st.lastOpen));
    h.setAttribute('aria-valuenow', String(p[1])); h.setAttribute('aria-valuetext', nm(p[1]));
  });
  [].slice.call(el.querySelectorAll('.lvlrange-lab')).forEach(function (b, i) {
    b.style.left = pos(i, n) + '%';
    b.textContent = nm(i) + (levels[i].locked ? ' 🔒' : '');
    b.disabled = dis || !!levels[i].locked;
    b.classList.toggle('in', i >= lo && i <= hi);
    b.classList.toggle('edge', i === lo || i === hi);
    b.setAttribute('aria-pressed', lo === i && hi === i ? 'true' : 'false');
    b.title = en ? 'Only this level' : 'Только этот уровень';
  });
  var all = q('.lvlrange-all'), full = lo === 0 && hi === st.lastOpen;
  all.textContent = en ? 'All levels, rising' : 'Все по нарастающей';
  all.hidden = full || dis;
  all.disabled = dis;
  var ro = q('.lvlrange-ro'); ro.textContent = '';
}

function notify(st) { if (st.o && st.o.onChange) st.o.onChange(st.lo, st.hi); }

function commit(el, st, lo, hi) {
  lo = clampIdx(lo, st.n); hi = clampIdx(hi, st.n);
  if (lo > st.lastOpen) lo = st.lastOpen; if (hi > st.lastOpen) hi = st.lastOpen;
  if (lo > hi) return;
  var changed = lo !== st.lo || hi !== st.hi;
  st.lo = lo; st.hi = hi; paint(el, st);
  if (st.drag) { if (changed) st.drag.changed = true; return; } // notify once, on release
  if (changed) notify(st);
}

function bind(el, st) {
  var track = el.querySelector('.lvlrange-track');
  function idxFromX(x) {
    var r = track.getBoundingClientRect();
    var t = r.width ? (x - r.left) / r.width : 0;
    return clampIdx(t * (st.n - 1), st.n);
  }
  function moveTo(which, idx) {
    if (which === 'min') commit(el, st, Math.min(idx, st.hi), st.hi);
    else commit(el, st, st.lo, Math.max(idx, st.lo));
  }
  track.addEventListener('pointerdown', function (e) {
    if (st.o && st.o.disabled) return;
    if (e.button != null && e.button !== 0) return;
    var idx = idxFromX(e.clientX), which = null, pending = false;
    if (st.lo === st.hi) {
      if (idx < st.lo) which = 'min'; else if (idx > st.hi) which = 'max'; else pending = true;
    } else {
      var dh = e.target && e.target.getAttribute && e.target.getAttribute('data-h');
      if (dh) which = dh;
      else { var dmin = Math.abs(idx - st.lo), dmax = Math.abs(idx - st.hi); which = dmin < dmax ? 'min' : dmax < dmin ? 'max' : (idx <= st.lo ? 'min' : 'max'); }
    }
    st.drag = { id: e.pointerId, x0: e.clientX, which: which, pending: pending, moved: false, idx0: idx };
    try { track.setPointerCapture(e.pointerId); } catch (err) {}
    el.classList.add('dragging');
    if (which && idx !== (which === 'min' ? st.lo : st.hi) && !e.target.classList.contains('lvlrange-h')) moveTo(which, idx);
    e.preventDefault();
  });
  track.addEventListener('pointermove', function (e) {
    var d = st.drag; if (!d || d.id !== e.pointerId) return;
    var dx = e.clientX - d.x0;
    if (d.pending) {
      if (Math.abs(dx) < 6) return;
      d.pending = false; d.which = dx < 0 ? 'min' : 'max';
    }
    if (Math.abs(dx) > 3) d.moved = true;
    var idx = idxFromX(e.clientX);
    if (d.which) moveTo(d.which, idx);
    e.preventDefault();
  });
  function up(e) {
    var d = st.drag; if (!d || (e.pointerId != null && d.id !== e.pointerId)) return;
    st.drag = null; el.classList.remove('dragging');
    if (d.changed) notify(st);
    try { track.releasePointerCapture(d.id); } catch (err) {}
  }
  track.addEventListener('pointerup', up);
  track.addEventListener('pointercancel', up);
  // keyboard on handles
  [].slice.call(el.querySelectorAll('.lvlrange-h')).forEach(function (h) {
    h.addEventListener('keydown', function (e) {
      if (st.o && st.o.disabled) return;
      var dir = e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : 0;
      if (!dir) return;
      e.preventDefault();
      var which = h.getAttribute('data-h');
      if (which === 'min') commit(el, st, Math.min(st.lo + dir, st.hi), st.hi);
      else commit(el, st, st.lo, Math.max(st.hi + dir, st.lo));
    });
  });
  el.addEventListener('click', function (e) {
    if (st.o && st.o.disabled) return;
    var lab = e.target.closest && e.target.closest('.lvlrange-lab');
    if (lab) {
      var i = +lab.dataset.lab; if (st.levels[i].locked) return;
      if (st.lo === i && st.hi === i) commit(el, st, 0, st.lastOpen); else commit(el, st, i, i);
      return;
    }
    if (e.target.closest && e.target.closest('.lvlrange-all')) commit(el, st, 0, st.lastOpen);
  });
}
