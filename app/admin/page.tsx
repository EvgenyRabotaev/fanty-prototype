'use client';

import React, { useEffect, useMemo, useState } from 'react';
import './admin.css';
import { CookieConsent } from '../../components/CookieConsent';
import {
  ANALYTICS_EVENT_NAME,
  CONSENT_EVENT_NAME,
  clearAnalyticsEvents,
  exportEventsAsCsv,
  exportEventsAsJson,
  getDefaultConsentForRegion,
  loadAnalyticsEvents,
  loadConsentLogs,
  loadConsentState,
  type AnalyticsEvent,
  type ConsentLogEntry,
  type CookieConsentState,
  type CookieRegionMode,
} from '../../lib/analytics';

type TabId = 'overview' | 'funnel' | 'clicks' | 'cookies' | 'events';

const REGIONS: { key: CookieRegionMode; label: string; law: string; color: string }[] = [
  { key: 'EU', label: '🇪🇺 ЕС / UK', law: 'GDPR + ePrivacy · строгий opt-in', color: '#60a5fa' },
  { key: 'RU_DIRECT', label: '🇷🇺 Россия', law: '152-ФЗ · уведомление', color: '#e8a87c' },
  { key: 'RU_VPN', label: '🛡️ РФ через VPN', law: 'GDPR на русском · строгий opt-in', color: '#f472b6' },
  { key: 'BY', label: '🇧🇾 Беларусь', law: 'Закон № 99-З · opt-in', color: '#c084fc' },
  { key: 'US', label: '🇺🇸 США', law: 'CCPA / CPRA · opt-out + GPC', color: '#34d399' },
];

const FUNNEL: { label: string; match: (e: AnalyticsEvent) => boolean }[] = [
  { label: '1. Заход на сайт', match: (e) => e.type === 'page_view' },
  { label: '2. Пробная карточка (5 секунд)', match: (e) => e.type === 'sample_card_flipped' },
  { label: '3. Старт тайного опроса', match: (e) => e.type === 'survey_started' || e.type === 'room_created' },
  { label: '4. Партнёр вошёл в комнату', match: (e) => e.type === 'room_joined' },
  { label: '5. Экран совпадений', match: (e) => e.type === 'match_screen_seen' || e.type === 'survey_completed' },
];

const TABS: { id: TabId; label: string }[] = [
  { id: 'overview', label: 'Обзор' },
  { id: 'funnel', label: 'Воронка и отвалы' },
  { id: 'clicks', label: 'Клики' },
  { id: 'cookies', label: 'Куки · 5 регионов' },
  { id: 'events', label: 'События и экспорт' },
];

function fmtTime(iso: string) {
  try {
    return new Date(iso).toLocaleString('ru-RU', { hour12: false });
  } catch {
    return iso;
  }
}

export default function AdminPage() {
  const [tab, setTab] = useState<TabId>('overview');
  const [events, setEvents] = useState<AnalyticsEvent[]>([]);
  const [logs, setLogs] = useState<ConsentLogEntry[]>([]);
  const [consent, setConsent] = useState<CookieConsentState>(() => getDefaultConsentForRegion('EU'));
  const [filter, setFilter] = useState<string>('all');
  const [preview, setPreview] = useState<CookieRegionMode>('EU');

  useEffect(() => {
    const refresh = () => {
      setEvents(loadAnalyticsEvents());
      setLogs(loadConsentLogs());
      setConsent(loadConsentState('EU'));
    };
    refresh();
    const onStorage = () => refresh();
    window.addEventListener(ANALYTICS_EVENT_NAME, onStorage);
    window.addEventListener(CONSENT_EVENT_NAME, onStorage);
    window.addEventListener('storage', onStorage);
    const t = window.setInterval(refresh, 4000);
    return () => {
      window.removeEventListener(ANALYTICS_EVENT_NAME, onStorage);
      window.removeEventListener(CONSENT_EVENT_NAME, onStorage);
      window.removeEventListener('storage', onStorage);
      window.clearInterval(t);
    };
  }, []);

  const supabaseReady = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  const sessions = useMemo(() => new Set(events.map((e) => e.sessionId)).size, [events]);
  const pageViews = events.filter((e) => e.type === 'page_view').length;
  const clicks = events.filter((e) => e.type === 'cta_click');
  const rage = events.filter((e) => e.type === 'rage_click').length;
  const roomsCreated = events.filter((e) => e.type === 'room_created').length;
  const roomsJoined = events.filter((e) => e.type === 'room_joined').length;
  const exits = events.filter((e) => e.type === 'page_exit');
  const avgSec = exits.length
    ? Math.round(exits.reduce((s, e) => s + Number(e.payload.duration_ms || 0), 0) / exits.length / 1000)
    : 0;
  const gated = events.filter((e) => e.consentGated).length;

  const funnel = useMemo(() => {
    const bySession = new Map<string, Set<number>>();
    for (const e of events) {
      FUNNEL.forEach((f, i) => {
        if (f.match(e)) {
          if (!bySession.has(e.sessionId)) bySession.set(e.sessionId, new Set());
          bySession.get(e.sessionId)!.add(i);
        }
      });
    }
    const counts = FUNNEL.map((_, i) => Array.from(bySession.values()).filter((s) => s.has(i)).length);
    return FUNNEL.map((f, i) => {
      const prev = i === 0 ? counts[0] : counts[i - 1];
      const drop = prev > 0 ? Math.round((1 - counts[i] / prev) * 100) : 0;
      return { label: f.label, count: counts[i], drop: i === 0 ? 0 : Math.max(0, drop) };
    });
  }, [events]);
  const funnelMax = Math.max(1, ...funnel.map((f) => f.count));

  const regionCounts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const e of events) c[e.geoBucket] = (c[e.geoBucket] || 0) + 1;
    return c;
  }, [events]);

  const deviceCounts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const e of events.filter((x) => x.type === 'page_view')) c[e.deviceType] = (c[e.deviceType] || 0) + 1;
    return c;
  }, [events]);

  const topClicks = useMemo(() => {
    const m = new Map<string, number>();
    for (const c of clicks) {
      const lbl = String(c.payload.label || c.payload.element_id || 'элемент');
      m.set(lbl, (m.get(lbl) || 0) + 1);
    }
    return Array.from(m.entries()).sort((a, b) => b[1] - a[1]).slice(0, 15);
  }, [clicks]);
  const topMax = Math.max(1, ...topClicks.map(([, n]) => n));

  const exitPaths = useMemo(() => {
    const m = new Map<string, { n: number; sec: number }>();
    for (const e of exits) {
      const p = String(e.payload.last_path || e.path);
      const cur = m.get(p) || { n: 0, sec: 0 };
      cur.n += 1;
      cur.sec += Number(e.payload.duration_ms || 0) / 1000;
      m.set(p, cur);
    }
    return Array.from(m.entries())
      .map(([p, v]) => ({ path: p, n: v.n, avg: Math.round(v.sec / v.n) }))
      .sort((a, b) => b.n - a.n);
  }, [exits]);

  const types = useMemo(() => Array.from(new Set(events.map((e) => e.type))).sort(), [events]);
  const shown = (filter === 'all' ? events : events.filter((e) => e.type === filter)).slice().reverse();

  return (
    <div className="adm">
      <header className="adm-head">
        <div>
          <p className="adm-eyebrow">YesYes · скрытая панель · noindex</p>
          <h1>Аналитика и куки</h1>
          <p className="adm-muted">
            Данные этого браузера (localStorage). Supabase:{' '}
            <b className={supabaseReady ? 'ok' : 'warn'}>
              {supabaseReady ? 'переменные заданы' : 'не подключён (NEXT_PUBLIC_SUPABASE_URL / ANON_KEY не заданы)'}
            </b>
          </p>
        </div>
        <div className="adm-actions">
          <button type="button" onClick={() => exportEventsAsJson(events)}>Экспорт JSON</button>
          <button type="button" onClick={() => exportEventsAsCsv(events)}>Экспорт CSV</button>
          <button
            type="button"
            className="danger"
            onClick={() => {
              if (window.confirm('Очистить локальные события аналитики в этом браузере?')) clearAnalyticsEvents();
            }}
          >
            Очистить
          </button>
        </div>
      </header>

      <nav className="adm-tabs" aria-label="Разделы">
        {TABS.map((t) => (
          <button key={t.id} type="button" className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </nav>

      {tab === 'overview' && (
        <>
          <section className="adm-kpis">
            {[
              ['Просмотры страниц', pageViews],
              ['Сессии', sessions],
              ['Клики по кнопкам', clicks.length],
              ['Rage-клики', rage],
              ['Комнат создано', roomsCreated],
              ['Входов в комнату', roomsJoined],
              ['Среднее время, сек', avgSec],
              ['Событий без согласия', gated],
            ].map(([l, v]) => (
              <div className="adm-kpi" key={String(l)}>
                <span>{l}</span>
                <b>{v}</b>
              </div>
            ))}
          </section>
          <section className="adm-grid2">
            <div className="adm-card">
              <h2>Регионы (события)</h2>
              {REGIONS.map((r) => {
                const n = regionCounts[r.key] || 0;
                const pct = events.length ? Math.round((n / events.length) * 100) : 0;
                return (
                  <div className="adm-bar" key={r.key}>
                    <span>{r.label}</span>
                    <div><i style={{ width: pct + '%', background: r.color }} /></div>
                    <b>{n}</b>
                  </div>
                );
              })}
            </div>
            <div className="adm-card">
              <h2>Устройства (просмотры)</h2>
              {['mobile', 'tablet', 'desktop'].map((d) => (
                <div className="adm-bar" key={d}>
                  <span>{d === 'mobile' ? '📱 Телефон' : d === 'tablet' ? '▭ Планшет' : '🖥 Компьютер'}</span>
                  <div><i style={{ width: (pageViews ? Math.round(((deviceCounts[d] || 0) / pageViews) * 100) : 0) + '%' }} /></div>
                  <b>{deviceCounts[d] || 0}</b>
                </div>
              ))}
              <h2 style={{ marginTop: 18 }}>Текущее согласие</h2>
              <p className="adm-muted">
                {consent.decided ? 'Выбор сделан' : 'Выбор ещё не сделан'} · аналитика {consent.analytics ? 'разрешена' : 'выключена'} · регион {consent.regionMode}
              </p>
            </div>
          </section>
        </>
      )}

      {tab === 'funnel' && (
        <section className="adm-grid2">
          <div className="adm-card">
            <h2>Воронка (по сессиям)</h2>
            {funnel.map((f) => (
              <div className="adm-bar adm-bar--funnel" key={f.label}>
                <span>{f.label}</span>
                <div><i style={{ width: Math.round((f.count / funnelMax) * 100) + '%' }} /></div>
                <b>{f.count}</b>
              </div>
            ))}
          </div>
          <div className="adm-card">
            <h2>Отвалы между шагами</h2>
            <table className="adm-table">
              <thead><tr><th>Шаг</th><th>Сессий</th><th>Отвал</th></tr></thead>
              <tbody>
                {funnel.map((f) => (
                  <tr key={f.label}><td>{f.label}</td><td>{f.count}</td><td className={f.drop >= 50 ? 'warn' : ''}>{f.drop}%</td></tr>
                ))}
              </tbody>
            </table>
            <h2 style={{ marginTop: 18 }}>Где уходят (последний экран)</h2>
            {exitPaths.length === 0 ? <p className="adm-muted">Пока нет событий ухода.</p> : (
              <table className="adm-table">
                <thead><tr><th>Экран</th><th>Уходов</th><th>Ср. сек</th></tr></thead>
                <tbody>{exitPaths.map((x) => <tr key={x.path}><td>{x.path}</td><td>{x.n}</td><td>{x.avg}</td></tr>)}</tbody>
              </table>
            )}
          </div>
        </section>
      )}

      {tab === 'clicks' && (
        <div className="adm-card">
          <h2>Тепловая карта кликов (топ элементов)</h2>
          {topClicks.length === 0 ? <p className="adm-muted">Кликов пока нет.</p> : topClicks.map(([lbl, n]) => (
            <div className="adm-bar" key={lbl}>
              <span title={lbl}>{lbl}</span>
              <div><i style={{ width: Math.round((n / topMax) * 100) + '%', opacity: 0.35 + 0.65 * (n / topMax) }} /></div>
              <b>{n}</b>
            </div>
          ))}
        </div>
      )}

      {tab === 'cookies' && (
        <>
          <div className="adm-card">
            <h2>Проверка 5 правовых режимов куки</h2>
            <p className="adm-muted">Выберите режим, чтобы увидеть настоящий баннер этого региона. Предпросмотр ничего не сохраняет и не пишет аналитику.</p>
            <div className="adm-regions">
              {REGIONS.map((r) => (
                <div className="adm-region" key={r.key} style={{ borderColor: r.color }}>
                  <b>{r.label}</b>
                  <span>{r.law}</span>
                  <button type="button" className={preview === r.key ? 'on' : ''} onClick={() => setPreview(r.key)}>Показать баннер</button>
                </div>
              ))}
            </div>
            <div className="adm-preview"><CookieConsent key={preview} previewRegion={preview} /></div>
          </div>
          <div className="adm-card">
            <h2>Журнал согласий ({logs.length})</h2>
            {logs.length === 0 ? <p className="adm-muted">Записей пока нет.</p> : (
              <table className="adm-table">
                <thead><tr><th>Время</th><th>Регион</th><th>Действие</th><th>Аналитика</th><th>GPC</th></tr></thead>
                <tbody>
                  {logs.slice().reverse().slice(0, 50).map((l) => (
                    <tr key={l.id}><td>{fmtTime(l.timestamp)}</td><td>{l.regionMode}</td><td>{l.action}</td><td>{l.analytics ? 'да' : 'нет'}</td><td>{l.gpc ? 'да' : 'нет'}</td></tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {tab === 'events' && (
        <div className="adm-card">
          <div className="adm-row">
            <h2>Все события ({events.length})</h2>
            <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Фильтр по типу">
              <option value="all">Все типы</option>
              {types.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="adm-scroll">
            <table className="adm-table">
              <thead><tr><th>Время</th><th>Тип</th><th>Путь</th><th>Регион</th><th>Устр.</th><th>Детали</th></tr></thead>
              <tbody>
                {shown.slice(0, 300).map((e) => (
                  <tr key={e.id}>
                    <td>{fmtTime(e.timestamp)}</td><td>{e.type}</td><td>{e.path}</td><td>{e.geoBucket}</td><td>{e.deviceType}</td>
                    <td className="adm-payload">{JSON.stringify(e.payload)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
