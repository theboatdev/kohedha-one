// Links between pages are plain <a> tags, so every page is a fresh load and the
// cleaned address set here is the only one Google Analytics gets.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function clean(address: string) {
  const url = new URL(address);
  url.searchParams.delete('ref');
  if (url.pathname.startsWith('/p/')) url.pathname = '/p';
  return url.toString();
}

/** Sets up gtag once. False when analytics is off, which it always is on /p/. */
export function startAnalytics() {
  if (!GA_ID || window.location.pathname.startsWith('/p/')) return false;
  if (!window.gtag) {
    window.dataLayer = window.dataLayer ?? [];
    window.gtag = function gtag() {
      // gtag.js reads the arguments object itself, not an array.
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('set', {
      page_location: clean(window.location.href),
      page_referrer: document.referrer ? clean(document.referrer) : '',
    });
    window.gtag('config', GA_ID);
  }
  return true;
}

export function track(event: string, params: Record<string, unknown> = {}) {
  if (startAnalytics()) window.gtag!('event', event, params);
}

/** Sends an event and then carries on, waiting at most a second. */
export function trackThen(event: string, params: Record<string, unknown>, done: () => void) {
  if (!startAnalytics()) return done();
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    done();
  };
  window.gtag!('event', event, { ...params, event_callback: finish });
  setTimeout(finish, 1000);
}
