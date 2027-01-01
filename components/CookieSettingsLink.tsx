'use client';

import { useEffect, useState } from 'react';
import { OPEN_BANNER_EVENT_NAME } from '../lib/analytics';
import { COOKIE_UI, detectCookieLang, type CookieLang } from './cookie-copy';

export function openCookieSettings() {
  window.dispatchEvent(new CustomEvent(OPEN_BANNER_EVENT_NAME, { detail: { userOpened: true } }));
}

export function CookieSettingsLink({ lang = 'ru' }: { lang?: CookieLang }) {
  const [current, setCurrent] = useState<CookieLang>(lang);
  useEffect(() => {
    const sync = () => setCurrent(detectCookieLang());
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    return () => mo.disconnect();
  }, []);
  return (
    <button
      type="button"
      className="yy-cookie-footer-link yy-cookie-footer-link--guide"
      data-track="cookie_reopen_pill"
      onClick={openCookieSettings}
    >
      {COOKIE_UI[current].reopen}
    </button>
  );
}
