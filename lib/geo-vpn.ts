export type RealRegion = 'RU' | 'BY_CIS' | 'EU_GLOBAL';
export type Currency = 'RUB' | 'EUR';
export type Lang = 'ru' | 'en';
export type PresetId = 'live' | 'ru_vpn_nl' | 'eu_berlin' | 'by_minsk';

export interface GeoSignals {
  browserTimeZone: string;
  timezoneOffsetMin: number;
  languages: string[];
  numberLocale: string;
  ipCountryCode: string | null;
  ipCountryName: string | null;
  ipCity: string | null;
  ipTimezone: string | null;
  ipOrg: string | null;
  ipStatus: 'loading' | 'ok' | 'fallback';
}

export interface GeoDecision {
  likelyRealRegion: RealRegion;
  vpnSuspected: boolean;
  confidence: 'high' | 'medium' | 'low';
  reasonRu: string;
  reasonEn: string;
  recommendedLang: Lang;
  recommendedCurrency: Currency;
  recommendedPaymentRailsRu: string[];
  recommendedPaymentRailsEn: string[];
  signals: GeoSignals;
  presetId: PresetId;
}

export const RU_TIMEZONES = new Set<string>([
  'Europe/Moscow',
  'Europe/Kaliningrad',
  'Europe/Samara',
  'Europe/Volgograd',
  'Europe/Saratov',
  'Europe/Astrakhan',
  'Europe/Ulyanovsk',
  'Europe/Kirov',
  'Europe/Simferopol',
  'Asia/Yekaterinburg',
  'Asia/Omsk',
  'Asia/Novosibirsk',
  'Asia/Barnaul',
  'Asia/Tomsk',
  'Asia/Novokuznetsk',
  'Asia/Krasnoyarsk',
  'Asia/Irkutsk',
  'Asia/Chita',
  'Asia/Yakutsk',
  'Asia/Khandyga',
  'Asia/Vladivostok',
  'Asia/Ust-Nera',
  'Asia/Magadan',
  'Asia/Sakhalin',
  'Asia/Srednekolymsk',
  'Asia/Kamchatka',
  'Asia/Anadyr',
  'W-SU',
]);

export const BY_CIS_TIMEZONES = new Set<string>([
  'Europe/Minsk',
  'Asia/Almaty',
  'Asia/Qyzylorda',
  'Asia/Aqtobe',
  'Asia/Aqtau',
  'Asia/Atyrau',
  'Asia/Oral',
  'Asia/Qostanay',
  'Asia/Tashkent',
  'Asia/Samarkand',
  'Asia/Bishkek',
  'Asia/Dushanbe',
  'Asia/Yerevan',
  'Asia/Baku',
  'Asia/Tbilisi',
]);

const CIS_COUNTRY_CODES = new Set(['BY', 'KZ', 'UZ', 'KG', 'TJ', 'AM', 'AZ', 'GE']);

export function collectBrowserSignals(): GeoSignals {
  if (typeof window === 'undefined') {
    return {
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
  }
  let browserTimeZone = 'UTC';
  try {
    browserTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    browserTimeZone = 'UTC';
  }
  let numberLocale = 'en-US';
  try {
    numberLocale = Intl.NumberFormat().resolvedOptions().locale || 'en-US';
  } catch {
    numberLocale = 'en-US';
  }
  const languages = Array.from(
    navigator.languages && navigator.languages.length > 0
      ? navigator.languages
      : [navigator.language || 'en-US']
  );
  return {
    browserTimeZone,
    timezoneOffsetMin: -new Date().getTimezoneOffset(),
    languages,
    numberLocale,
    ipCountryCode: null,
    ipCountryName: null,
    ipCity: null,
    ipTimezone: null,
    ipOrg: null,
    ipStatus: 'loading',
  };
}

export async function fetchIpGeo(timeoutMs = 3000): Promise<Partial<GeoSignals>> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch('https://get.geojs.io/v1/ip/geo.json', {
      signal: controller.signal,
      cache: 'no-store',
    });
    if (!res.ok) throw new Error('geojs status ' + res.status);
    const data = await res.json();
    return {
      ipCountryCode: typeof data.country_code === 'string' ? data.country_code.toUpperCase() : null,
      ipCountryName: typeof data.country === 'string' ? data.country : null,
      ipCity: typeof data.city === 'string' ? data.city : null,
      ipTimezone: typeof data.timezone === 'string' ? data.timezone : null,
      ipOrg: typeof data.organization_name === 'string' ? data.organization_name : null,
      ipStatus: 'ok',
    };
  } catch {
    try {
      const c2 = new AbortController();
      const t2 = setTimeout(() => c2.abort(), 2000);
      const res2 = await fetch('https://ipwho.is/', { signal: c2.signal, cache: 'no-store' });
      clearTimeout(t2);
      if (!res2.ok) throw new Error('ipwho status ' + res2.status);
      const d2 = await res2.json();
      if (d2 && d2.success !== false) {
        return {
          ipCountryCode: typeof d2.country_code === 'string' ? d2.country_code.toUpperCase() : null,
          ipCountryName: typeof d2.country === 'string' ? d2.country : null,
          ipCity: typeof d2.city === 'string' ? d2.city : null,
          ipTimezone: d2.timezone && typeof d2.timezone.id === 'string' ? d2.timezone.id : null,
          ipOrg: d2.connection && typeof d2.connection.isp === 'string' ? d2.connection.isp : null,
          ipStatus: 'ok',
        };
      }
    } catch {
      // ignore fallback error
    }
    return { ipStatus: 'fallback' };
  } finally {
    clearTimeout(timer);
  }
}

export const SIMULATION_SIGNALS: Record<Exclude<PresetId, 'live'>, GeoSignals> = {
  ru_vpn_nl: {
    browserTimeZone: 'Europe/Moscow',
    timezoneOffsetMin: 180,
    languages: ['ru-RU', 'ru', 'en-US'],
    numberLocale: 'ru-RU',
    ipCountryCode: 'NL',
    ipCountryName: 'Netherlands',
    ipCity: 'Amsterdam',
    ipTimezone: 'Europe/Amsterdam',
    ipOrg: 'M247 Europe SRL',
    ipStatus: 'ok',
  },
  eu_berlin: {
    browserTimeZone: 'Europe/Berlin',
    timezoneOffsetMin: 60,
    languages: ['de-DE', 'en-US', 'en'],
    numberLocale: 'de-DE',
    ipCountryCode: 'DE',
    ipCountryName: 'Germany',
    ipCity: 'Berlin',
    ipTimezone: 'Europe/Berlin',
    ipOrg: 'Deutsche Telekom AG',
    ipStatus: 'ok',
  },
  by_minsk: {
    browserTimeZone: 'Europe/Minsk',
    timezoneOffsetMin: 180,
    languages: ['ru-BY', 'ru', 'be'],
    numberLocale: 'ru-BY',
    ipCountryCode: 'BY',
    ipCountryName: 'Belarus',
    ipCity: 'Minsk',
    ipTimezone: 'Europe/Minsk',
    ipOrg: 'Beltelecom',
    ipStatus: 'ok',
  },
};

export function evaluateGeoDecision(signals: GeoSignals, presetId: PresetId = 'live'): GeoDecision {
  const tz = signals.browserTimeZone || 'UTC';
  const langsLower = signals.languages.map((l) => l.toLowerCase());
  const hasRuLang = langsLower.some((l) => l === 'ru' || l.startsWith('ru-'));
  const hasBeOrCisLang = langsLower.some(
    (l) => l === 'be' || l.startsWith('be-') || l === 'kk' || l.startsWith('kk-')
  );
  const isRuTz = RU_TIMEZONES.has(tz);
  const isByCisTz = BY_CIS_TIMEZONES.has(tz);
  const ip = signals.ipCountryCode;
  const isRuOffset = signals.timezoneOffsetMin >= 120 && signals.timezoneOffsetMin <= 720;
  const tzDiffersFromIp = Boolean(signals.ipTimezone && signals.ipTimezone !== tz);

  // 1. Direct Russia IP
  if (ip === 'RU') {
    return {
      likelyRealRegion: 'RU',
      vpnSuspected: false,
      confidence: 'high',
      reasonRu: `IP из России (${signals.ipCity || 'RU'}), часовой пояс ${tz} - прямой заход из РФ.`,
      reasonEn: `Russian IP (${signals.ipCity || 'RU'}) and timezone ${tz} - direct RU visitor.`,
      recommendedLang: 'ru',
      recommendedCurrency: 'RUB',
      recommendedPaymentRailsRu: ['СБП / карты РФ (₽)', 'Telegram Stars', 'Lava.top'],
      recommendedPaymentRailsEn: ['SBP / RU Cards (₽)', 'Telegram Stars', 'Lava.top'],
      signals,
      presetId,
    };
  }

  // 2. Non-RU IP, but Russian timezone OR (RU language + RU/CIS offset + timezone mismatch)
  if (isRuTz || (hasRuLang && !isByCisTz && isRuOffset && ip && !CIS_COUNTRY_CODES.has(ip) && tzDiffersFromIp)) {
    const vpnSuspected = Boolean(ip && ip !== 'RU');
    return {
      likelyRealRegion: 'RU',
      vpnSuspected,
      confidence: isRuTz ? 'high' : 'medium',
      reasonRu: vpnSuspected
        ? `IP показывает ${signals.ipCountryName || ip} (${ip}), но часовой пояс браузера ${tz} и язык ${signals.languages[0] || 'ru'} → вероятный VPN из РФ.`
        : `Часовой пояс ${tz} и язык ${signals.languages[0] || 'ru'} указывают на РФ (IP не определён).`,
      reasonEn: vpnSuspected
        ? `IP shows ${signals.ipCountryName || ip} (${ip}), but browser timezone is ${tz} with locale ${signals.languages[0] || 'ru'} → likely RU visitor behind VPN.`
        : `Browser timezone ${tz} and locale ${signals.languages[0] || 'ru'} point to RU (IP unavailable).`,
      recommendedLang: 'ru',
      recommendedCurrency: 'RUB',
      recommendedPaymentRailsRu: ['СБП / карты РФ (₽)', 'Telegram Stars', 'Lava.top'],
      recommendedPaymentRailsEn: ['SBP / RU Cards (₽)', 'Telegram Stars', 'Lava.top'],
      signals,
      presetId,
    };
  }

  // 3. Belarus / CIS
  if (ip === 'BY' || isByCisTz || (ip && CIS_COUNTRY_CODES.has(ip) && (hasRuLang || hasBeOrCisLang))) {
    const vpnSuspected = Boolean(ip && ip !== 'BY' && !CIS_COUNTRY_CODES.has(ip));
    return {
      likelyRealRegion: 'BY_CIS',
      vpnSuspected,
      confidence: 'high',
      reasonRu: vpnSuspected
        ? `IP из ${signals.ipCountryName || ip} (${ip}), но часовой пояс ${tz} → Беларусь / СНГ через VPN. Даём RU + гибкий выбор ₽ / €.`
        : `Регион Беларусь / СНГ (IP: ${ip || '-'}, пояс ${tz}). Показываем RU с переключением ₽ / €.`,
      reasonEn: vpnSuspected
        ? `IP from ${signals.ipCountryName || ip} (${ip}), but timezone ${tz} → Belarus / CIS behind VPN. Showing RU + flexible RUB/EUR.`
        : `Belarus / CIS region (IP: ${ip || '-'}, timezone ${tz}). Showing RU with RUB/EUR switcher.`,
      recommendedLang: 'ru',
      recommendedCurrency: 'RUB',
      recommendedPaymentRailsRu: ['Карты РБ / РФ (₽ / BYN)', 'Visa / Mastercard (€)', 'Telegram Stars'],
      recommendedPaymentRailsEn: ['BY / RU Cards (₽ / BYN)', 'Visa / Mastercard (€)', 'Telegram Stars'],
      signals,
      presetId,
    };
  }

  // 4. EU / Global
  return {
    likelyRealRegion: 'EU_GLOBAL',
    vpnSuspected: false,
    confidence: ip ? 'high' : 'low',
    reasonRu: `IP: ${signals.ipCountryName || ip || 'не определён'}, пояс ${tz}, язык ${signals.languages[0] || 'en'} → Европа / Global (EN + €).`,
    reasonEn: `IP: ${signals.ipCountryName || ip || 'unknown'}, timezone ${tz}, locale ${signals.languages[0] || 'en'} → Europe / Global (EN + €).`,
    recommendedLang: hasRuLang ? 'ru' : 'en',
    recommendedCurrency: 'EUR',
    recommendedPaymentRailsRu: ['Visa / Mastercard (€)', 'Apple Pay / Google Pay', 'Telegram Stars'],
    recommendedPaymentRailsEn: ['Visa / Mastercard (€)', 'Apple Pay / Google Pay', 'Telegram Stars'],
    signals,
    presetId,
  };
}
