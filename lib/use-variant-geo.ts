'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  collectBrowserSignals,
  evaluateGeoDecision,
  fetchIpGeo,
  SIMULATION_SIGNALS,
  type Currency,
  type GeoDecision,
  type GeoSignals,
  type Lang,
  type PresetId,
} from './geo-vpn';

const PRESET_KEY = 'yesyes_variant_preset_v1';

const SSR_DEFAULT_SIGNALS: GeoSignals = {
  browserTimeZone: 'UTC',
  timezoneOffsetMin: 0,
  languages: ['en-US'],
  numberLocale: 'en-US',
  ipCountryCode: null,
  ipCountryName: null,
  ipCity: null,
  ipTimezone: null,
  ipOrg: null,
  ipStatus: 'loading',
};

export interface VariantGeoState {
  decision: GeoDecision;
  presetId: PresetId;
  setPresetId: (id: PresetId) => void;
  lang: Lang;
  setLang: (l: Lang) => void;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  ipLoading: boolean;
}

export function useVariantGeo(): VariantGeoState {
  const [liveSignals, setLiveSignals] = useState<GeoSignals>(SSR_DEFAULT_SIGNALS);
  const [presetId, setPresetIdState] = useState<PresetId>('live');
  const [langOverride, setLangOverride] = useState<Lang | null>(null);
  const [currencyOverride, setCurrencyOverride] = useState<Currency | null>(null);

  useEffect(() => {
    const initial = collectBrowserSignals();
    setLiveSignals(initial);
    try {
      const saved = sessionStorage.getItem(PRESET_KEY) as PresetId | null;
      if (saved && (saved === 'live' || saved in SIMULATION_SIGNALS)) {
        setPresetIdState(saved);
      }
    } catch {
      // ignore storage errors
    }

    let cancelled = false;
    fetchIpGeo(3000).then((ipPart) => {
      if (cancelled) return;
      setLiveSignals((prev) => ({ ...prev, ...ipPart }));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const decision = useMemo(() => {
    const sigs = presetId === 'live' ? liveSignals : SIMULATION_SIGNALS[presetId];
    return evaluateGeoDecision(sigs, presetId);
  }, [liveSignals, presetId]);

  const setPresetId = (id: PresetId) => {
    setPresetIdState(id);
    setLangOverride(null);
    setCurrencyOverride(null);
    try {
      sessionStorage.setItem(PRESET_KEY, id);
    } catch {
      // ignore
    }
  };

  const lang: Lang = langOverride ?? decision.recommendedLang;
  const currency: Currency = currencyOverride ?? decision.recommendedCurrency;

  return {
    decision,
    presetId,
    setPresetId,
    lang,
    setLang: (l) => setLangOverride(l),
    currency,
    setCurrency: (c) => setCurrencyOverride(c),
    ipLoading: presetId === 'live' && liveSignals.ipStatus === 'loading',
  };
}
