'use client';

import { useEffect, useRef, useState } from 'react';
import { BASE } from '../lib/seo';

type Code = 'ru' | 'en' | 'de' | 'es' | 'fr' | 'pl';
const LANGS: { code: Code; name: string; path: string }[] = [
  { code: 'ru', name: 'Русский', path: '/ru/' },
  { code: 'en', name: 'English', path: '/' },
  { code: 'de', name: 'Deutsch', path: '/de/' },
  { code: 'es', name: 'Español', path: '/es/' },
  { code: 'fr', name: 'Français', path: '/fr/' },
  { code: 'pl', name: 'Polski', path: '/pl/' },
];

/** Compact header language dropdown used on the DE / ES / FR / PL landing pages. */
export function LangDropdown({ current }: { current: Code }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btnRef.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className={`langdrop ig-langdrop${open ? ' open' : ''}`} ref={ref}>
      <button
        ref={btnRef}
        type="button"
        className="lang lang-toggle"
        id="langBtn"
        aria-label="Language"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="langMenu"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="lang-cur">{current.toUpperCase()}</span>
        <svg className="lang-chev" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div className="lang-menu" id="langMenu" role="menu" aria-label="Language" hidden={!open}>
        {LANGS.map((l) => {
          const active = l.code === current;
          return (
            <a
              key={l.code}
              role="menuitem"
              className={`lang-opt${active ? ' is-active' : ''}`}
              href={BASE + l.path}
              data-lang={l.code}
              lang={l.code}
              hrefLang={l.code}
              aria-current={active ? 'true' : undefined}
              onClick={(e) => {
                try { localStorage.setItem('lang', l.code); } catch {}
                if (active) {
                  e.preventDefault();
                  setOpen(false);
                }
              }}
            >
              <span className="lang-code">{l.code.toUpperCase()}</span>
              <span className="lang-name">{l.name}</span>
              <span className="lang-check" aria-hidden="true">✓</span>
            </a>
          );
        })}
      </div>
    </div>
  );
}
