/* YesYes · Telegram Mini App helpers (Stage 1).
   Detects Telegram, reads the room code from startapp=room_<CODE>, saves and loads the
   evening snapshot in Telegram CloudStorage + localStorage, builds the 1-click invite. */
export var BOT_APP = 'https://t.me/YesYesGameBot/app';
export var SESSION_KEY = 'yesyes_session';
export var SESSION_TTL = 24 * 3600e3;
export var INVITE_TEXT = 'Зову тебя на вечер в YesYes! Три уровня: Нежно, Тепло, Смело. Открой приглашение, и мы сразу окажемся в одной комнате.';

export function tgApp() {
  try { return (typeof window !== 'undefined' && window.Telegram && window.Telegram.WebApp) || null; } catch (e) { return null; }
}
function launchParams() {
  var out = {};
  try {
    var h = String(location.hash || '').replace(/^#/, '');
    [String(location.search || '').replace(/^\?/, ''), h].forEach(function (part) {
      if (!part) return;
      part.split('&').forEach(function (kv) {
        var i = kv.indexOf('='), k = i < 0 ? kv : kv.slice(0, i);
        if (k.indexOf('tgWebApp') === 0) { try { out[k] = decodeURIComponent(i < 0 ? '' : kv.slice(i + 1)); } catch (e) { out[k] = kv.slice(i + 1); } }
      });
    });
  } catch (e) {}
  return out;
}
export function isTelegram() {
  var tg = tgApp(), lp = launchParams();
  if (tg && tg.initData) return true;
  if (lp.tgWebAppPlatform && lp.tgWebAppPlatform !== 'unknown') return true;
  if (lp.tgWebAppData || lp.tgWebAppStartParam) return true;
  try { if (tg && tg.platform && tg.platform !== 'unknown' && (lp.tgWebAppVersion || tg.initDataUnsafe)) return !!lp.tgWebAppVersion; } catch (e) {}
  return false;
}
export function tgUserName() {
  try { var u = tgApp().initDataUnsafe.user; return u && u.first_name ? String(u.first_name).slice(0, 20) : ''; } catch (e) { return ''; }
}
function param(name) { try { return new URLSearchParams(location.search).get(name) || ''; } catch (e) { return ''; } }
function stripRoom(v) {
  v = String(v || '').trim();
  if (/^room[_-]/i.test(v)) v = v.replace(/^room[_-]/i, '');
  v = v.toUpperCase().replace(/[^A-Z0-9]/g, '');
  return v.length === 5 ? v : '';
}
/* room code from start_param (room_CODE), ?tgWebAppStartParam=room_CODE, #...tgWebAppStartParam=room_CODE, ?room=CODE */
export function startRoomCode() {
  var tg = tgApp(), c = '';
  try { c = stripRoom(tg && tg.initDataUnsafe && tg.initDataUnsafe.start_param); } catch (e) {}
  if (!c) c = stripRoom(launchParams().tgWebAppStartParam);
  if (!c) { var r = param('room'); if (r && isTelegram()) c = stripRoom(r); }
  return c;
}
export function wantsResume() { return param('resume') === '1'; }

export function initTelegram() {
  if (!isTelegram()) return false;
  var tg = tgApp();
  document.body.classList.add('tg-miniapp');
  document.documentElement.classList.add('tg-miniapp-root');
  if (tg) {
    try { tg.ready(); } catch (e) {}
    try { tg.expand(); } catch (e) {}
    try { tg.setHeaderColor && tg.setHeaderColor('#0c0811'); } catch (e) {}
    try { tg.setBackgroundColor && tg.setBackgroundColor('#0c0811'); } catch (e) {}
    try { tg.disableVerticalSwipes && tg.disableVerticalSwipes(); } catch (e) {}
    var setH = function () {
      try {
        var h = tg.viewportStableHeight || tg.viewportHeight;
        if (h) document.documentElement.style.setProperty('--tg-viewport-stable-height', h + 'px');
      } catch (e) {}
    };
    setH();
    try { tg.onEvent && tg.onEvent('viewportChanged', setH); } catch (e) {}
  }
  return true;
}

/* ---------- session snapshot ---------- */
function parse(raw) {
  if (!raw) return null;
  try { var s = typeof raw === 'string' ? JSON.parse(raw) : raw; return s && typeof s === 'object' ? s : null; } catch (e) { return null; }
}
export function validSession(s) {
  if (!s || s.done || !Array.isArray(s.deckIds) || !s.deckIds.length) return false;
  if (!s.updatedAt || Date.now() - s.updatedAt > SESSION_TTL) return false;
  if (typeof s.cardIndex !== 'number' || s.cardIndex < 0 || s.cardIndex >= s.deckIds.length) return false;
  return true;
}
function localGet() { try { return parse(localStorage.getItem(SESSION_KEY)); } catch (e) { return null; } }
function cloud() { var tg = tgApp(); return isTelegram() && tg && tg.CloudStorage && tg.isVersionAtLeast && tg.isVersionAtLeast('6.9') ? tg.CloudStorage : null; }

export function saveSession(s) {
  var raw = JSON.stringify(s);
  try { localStorage.setItem(SESSION_KEY, raw); } catch (e) {}
  var cs = cloud();
  if (cs) { try { cs.setItem(SESSION_KEY, raw, function () {}); } catch (e) {} }
}
export function clearSession() {
  try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
  var cs = cloud();
  if (cs) { try { cs.removeItem(SESSION_KEY, function () {}); } catch (e) {} }
}
/* newest of CloudStorage and localStorage; cb(session|null) */
export function loadSession(cb) {
  var local = localGet(), cs = cloud(), done = false;
  if (!cs) { cb(local); return; }
  var finish = function (remote) {
    if (done) return; done = true;
    remote = parse(remote);
    var best = local;
    if (remote && (!local || (remote.updatedAt || 0) >= (local.updatedAt || 0))) best = remote;
    // a cleared session: if local is gone and remote says done, nothing to resume
    cb(best || null);
  };
  try { cs.getItem(SESSION_KEY, function (err, val) { finish(err ? null : val); }); } catch (e) { finish(null); }
  setTimeout(function () { finish(null); }, 2500);
}

/* ---------- invite ---------- */
export function inviteLink(code) { return BOT_APP + '?startapp=room_' + encodeURIComponent(code); }
export function shareInvite(code) {
  var url = 'https://t.me/share/url?url=' + encodeURIComponent(inviteLink(code)) + '&text=' + encodeURIComponent(INVITE_TEXT);
  var tg = tgApp();
  if (isTelegram() && tg && tg.openTelegramLink) { try { tg.openTelegramLink(url); return true; } catch (e) {} }
  try { var w = window.open(url, '_blank', 'noopener'); if (w) return true; } catch (e) {}
  location.href = url;
  return true;
}
/* ---------- share the game with friends (end screen) ---------- */
export var SHARE_BOT = 'https://t.me/YesYesGameBot';
export var SHARE_TEXT = 'Классная игра для пар на вечер - нежные и смелые задания. Попробуйте!';
export function shareFriendsUrl() {
  return 'https://t.me/share/url?url=' + encodeURIComponent(SHARE_BOT) + '&text=' + encodeURIComponent(SHARE_TEXT);
}
export function shareWithFriends() {
  var url = shareFriendsUrl();
  var tg = tgApp();
  if (isTelegram() && tg && tg.openTelegramLink) { try { tg.openTelegramLink(url); return url; } catch (e) {} }
  // With 'noopener' window.open always returns null, so a blocked popup is detected by a blank probe window.
  var probe = null;
  try { probe = window.open('', '_blank'); } catch (e) { probe = null; }
  if (!probe) {
    try { var w = window.open(url, '_blank', 'noopener,noreferrer'); if (w) return url; } catch (e) {}
    location.href = url;
    return url;
  }
  try { probe.opener = null; } catch (e) {}
  try { probe.location.replace(url); } catch (e) { try { probe.close(); } catch (e2) {} location.href = url; }
  return url;
}
export function isMobile() {
  try { return matchMedia('(pointer:coarse)').matches || /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent); } catch (e) { return false; }
}
