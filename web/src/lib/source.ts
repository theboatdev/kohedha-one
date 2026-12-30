export type Source = {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  landingPath?: string;
};

const KEY = 'k1-source';

export function readSource(): Source {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Source;
  } catch {
    return {};
  }
}

/** Remembers the first page someone landed on, and the first campaign tags. */
export function rememberSource() {
  const tags = new URLSearchParams(window.location.search);
  const saved = readSource();
  if (saved.landingPath && (saved.utmSource || !tags.get('utm_source'))) return;
  const tag = (name: string) => tags.get(name)?.slice(0, 100) || undefined;
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({
        utmSource: tag('utm_source'),
        utmMedium: tag('utm_medium'),
        utmCampaign: tag('utm_campaign'),
        landingPath: window.location.pathname.slice(0, 200),
      } satisfies Source),
    );
  } catch {
    // Storage is blocked. The request still works without it.
  }
}
