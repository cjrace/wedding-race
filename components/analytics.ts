// The one place custom GoatCounter events are defined and sent. Page views are
// sent by goatcounter.tsx; see the README's Analytics section for the rules.
//
// An event is a fixed name from the list below, with nothing variable in it:
// no playback IDs, URLs, paths or query strings. Names are lower-case and
// shaped area:detail. The one open part is outbound:<hostname>, where the
// hostname of a link to another site is checked against a strict pattern.

declare global {
  interface Window {
    goatcounter?: {
      // eslint-disable-next-line no-unused-vars
      count: (vars: {
        path: string;
        title?: string;
        event?: boolean;
        no_session?: boolean;
      }) => void;
    };
  }
}

export const ALLOWED_EVENTS = [
  // A film's play button was pressed
  "film-play:wedding",
  "film-play:mini-moon",
  "film-play:highlights",
  // The confetti button was pressed
  "confetti:throw",
  // A Google Photos album was opened. Named here because the albums' links are
  // private, so they must never be sent
  "album-open:getting-ready",
  "album-open:ceremony-and-reception",
  "album-open:speeches",
  "album-open:first-dance",
  "album-open:wedding-album",
  "album-open:through-your-eyes",
] as const;

// A link to another site was followed: the hostname only, never the path
export type OutboundEvent = `outbound:${string}`;
export type FixedEvent = (typeof ALLOWED_EVENTS)[number];
export type AlbumEvent = Extract<FixedEvent, `album-open:${string}`>;
export type AnalyticsEvent = FixedEvent | OutboundEvent;

// Letters, digits, dots and hyphens only, so nothing but a hostname fits
const HOSTNAME = /^[a-z0-9]([a-z0-9.-]{0,251}[a-z0-9])?$/;

// If GoatCounter's script is blocked or slow, events wait here and are sent
// when it loads. The cap stops the list growing for ever if it never does.
const MAX_QUEUED = 20;
let queued: AnalyticsEvent[] = [];

export function isFixedEvent(name: string): name is FixedEvent {
  return (ALLOWED_EVENTS as readonly string[]).includes(name);
}

function isAllowed(name: string): name is AnalyticsEvent {
  if (isFixedEvent(name)) return true;
  return name.startsWith("outbound:") && HOSTNAME.test(name.slice(9));
}

function scriptReady() {
  return typeof window.goatcounter?.count === "function";
}

// GoatCounter counts a repeat from the same visit only once, unless told to
// GoatCounter counts a repeat from the same visit only once, unless told to
// skip sessions, so every event asks for that. Analytics must never get in the
// way, so any failure is ignored.
function send(name: AnalyticsEvent) {
  try {
    window.goatcounter?.count({
      path: name,
      title: name,
      event: true,
      no_session: true,
    });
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

// The event for a link to another site. Only the hostname is ever used: the
// path, query and fragment are dropped, and so is a leading www. Links within the site, and anything
// that is not a web link, are not counted.
export function outboundEvent(href: string): AnalyticsEvent | undefined {
  try {
    const { protocol, hostname } = new URL(href, window.location.href);
    if (protocol !== "https:" && protocol !== "http:") return undefined;
    // A leading www. is dropped so a site is one name however it is linked
    const host = hostname.replace(/^www\./, "");
    if (host === window.location.hostname.replace(/^www\./, "")) {
      return undefined;
    }
    const name = `outbound:${host}`;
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
