// The one place custom GoatCounter events are defined and sent. Page views are
// sent by goatcounter.tsx; see the README's Analytics section for the rules.
//
// An event is a fixed name from the list below, with nothing variable in it:
// no playback IDs, URLs, paths or query strings. Names are lower-case,
// hyphenated and shaped area:detail.

declare global {
  interface Window {
    goatcounter?: {
      // eslint-disable-next-line no-unused-vars
      count: (vars: { path: string; title?: string; event?: boolean }) => void;
    };
  }
}

export const ALLOWED_EVENTS = [
  // A film's play button was pressed
  "film-play:wedding",
  "film-play:mini-moon",
  "film-play:highlights",
  // A link to another site was followed. The hostname only, for the albums
  // and the photographer's credit
  "outbound:photos.app.goo.gl",
  "outbound:scottcarneyphotography.com",
] as const;

export type AnalyticsEvent = (typeof ALLOWED_EVENTS)[number];

// If GoatCounter's script is blocked or slow, events wait here and are sent
// when it loads. The cap stops the list growing for ever if it never does.
const MAX_QUEUED = 20;
let queued: AnalyticsEvent[] = [];

function isAllowed(name: string): name is AnalyticsEvent {
  return (ALLOWED_EVENTS as readonly string[]).includes(name);
}

function scriptReady() {
  return typeof window.goatcounter?.count === "function";
}

// Analytics must never get in the way, so any failure is ignored.
function send(name: AnalyticsEvent) {
  try {
    window.goatcounter?.count({ path: name, title: name, event: true });
  } catch {
    // A blocked or broken script is ignored
  }
}

export function trackEvent(name: AnalyticsEvent) {
  try {
    if (typeof window === "undefined") return;
    // Without the setting (previews, local builds, tests) nothing is sent
    if (!process.env.NEXT_PUBLIC_GOATCOUNTER_ENDPOINT) return;
    if (!isAllowed(name)) return;
    if (scriptReady()) send(name);
    else if (queued.length < MAX_QUEUED) queued.push(name);
  } catch {
    // Never throw into the caller
  }
}

// The event for a link to another site, if it is one that is counted. Only the
// hostname is ever used: the path, query and fragment are dropped.
export function outboundEvent(href: string): AnalyticsEvent | undefined {
  try {
    const { protocol, hostname } = new URL(href, window.location.href);
    if (protocol !== "https:" && protocol !== "http:") return undefined;
    if (hostname === window.location.hostname) return undefined;
    const name = `outbound:${hostname}`;
    return isAllowed(name) ? name : undefined;
  } catch {
    return undefined;
  }
}

// Called by goatcounter.tsx once the script has loaded and counted the page
export function flushQueuedEvents() {
  try {
    if (typeof window === "undefined" || !scriptReady()) return;
    const waiting = queued;
    queued = [];
    waiting.forEach(send);
  } catch {
    // Never throw into the caller
  }
}
