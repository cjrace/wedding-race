type Analytics = typeof import("../analytics");

// The module keeps a queue, so each test loads a fresh copy
async function load(): Promise<Analytics> {
  jest.resetModules();
  return import("../analytics");
}

const count = jest.fn();

beforeEach(() => {
  count.mockReset();
  process.env.NEXT_PUBLIC_GOATCOUNTER_ENDPOINT =
    "https://test.goatcounter.example/count";
  window.goatcounter = { count };
});

afterEach(() => {
  delete process.env.NEXT_PUBLIC_GOATCOUNTER_ENDPOINT;
  delete window.goatcounter;
});

const paths = () => count.mock.calls.map(([vars]) => vars.path as string);

describe("The allowed events", () => {
  it("are lower-case, hyphenated, shaped area:detail and unique", async () => {
    const { ALLOWED_EVENTS } = await load();
    for (const name of ALLOWED_EVENTS) {
      expect(name).toMatch(/^[a-z]+(-[a-z]+)*:[a-z]+(-[a-z]+)*$/);
    }
    expect(new Set(ALLOWED_EVENTS).size).toBe(ALLOWED_EVENTS.length);
  });
});

describe("trackEvent", () => {
  it("sends the name as an event, with the name as its title", async () => {
    const { trackEvent } = await load();
    trackEvent("film-play:wedding");
    expect(count).toHaveBeenCalledTimes(1);
    expect(count).toHaveBeenCalledWith({
      path: "film-play:wedding",
      title: "film-play:wedding",
      event: true,
      no_session: true,
    });
  });

  it("asks for every confetti press to be counted", async () => {
    const { trackEvent } = await load();
    trackEvent("confetti:throw");
    trackEvent("confetti:throw");
    expect(count).toHaveBeenCalledTimes(2);
    expect(count).toHaveBeenLastCalledWith({
      path: "confetti:throw",
      title: "confetti:throw",
      event: true,
      no_session: true,
    });
  });

  it("asks for every outbound link click to be counted", async () => {
    const { trackEvent } = await load();
    trackEvent("outbound:photos.app.goo.gl");
    expect(count).toHaveBeenCalledWith({
      path: "outbound:photos.app.goo.gl",
      title: "outbound:photos.app.goo.gl",
      event: true,
      no_session: true,
    });
  });

  it("does nothing without the endpoint setting", async () => {
    delete process.env.NEXT_PUBLIC_GOATCOUNTER_ENDPOINT;
    const { trackEvent, flushQueuedEvents } = await load();
    trackEvent("film-play:wedding");
    flushQueuedEvents();
    expect(count).not.toHaveBeenCalled();
  });

  it("rejects names outside the allowed list", async () => {
    const { trackEvent, flushQueuedEvents } = await load();
    for (const name of [
      "film-play:abc123-playback-id",
      "outbound:",
      "outbound:photos.app.goo.gl/b92NuHKJ1XZ2dXYU7",
      "outbound:photos.app.goo.gl?invite=private",
      "outbound:bad host",
      "outbound:Example.com",
      "/film-play:wedding",
      "",
    ]) {
      trackEvent(name as never);
    }
    flushQueuedEvents();
    expect(count).not.toHaveBeenCalled();
  });

  it("queues events until the script has loaded, then sends each once in order", async () => {
    delete window.goatcounter;
    const { trackEvent, flushQueuedEvents } = await load();
    trackEvent("film-play:wedding");
    trackEvent("outbound:photos.app.goo.gl");
    trackEvent("outbound:everymomentcaptured.co.uk");

    // Still waiting for the script, so flushing sends nothing
    flushQueuedEvents();
    expect(count).not.toHaveBeenCalled();

    window.goatcounter = { count };
    flushQueuedEvents();
    flushQueuedEvents();
    expect(paths()).toEqual([
      "film-play:wedding",
      "outbound:photos.app.goo.gl",
      "outbound:everymomentcaptured.co.uk",
    ]);
  });

  it("stops queueing after 20 events if the script never loads", async () => {
    delete window.goatcounter;
    const { trackEvent, flushQueuedEvents } = await load();
    for (let i = 0; i < 50; i++) trackEvent("film-play:wedding");
    window.goatcounter = { count };
    flushQueuedEvents();
    expect(count).toHaveBeenCalledTimes(20);
  });

  it("ignores a script that throws", async () => {
    count.mockImplementation(() => {
      throw new Error("blocked");
    });
    const { trackEvent, flushQueuedEvents } = await load();
    expect(() => {
      trackEvent("film-play:wedding");
      flushQueuedEvents();
    }).not.toThrow();
    expect(count).toHaveBeenCalledTimes(1);
  });
});

describe("outboundEvent", () => {
  it.each([
    [
      "https://photos.app.goo.gl/b92NuHKJ1XZ2dXYU7",
      "outbound:photos.app.goo.gl",
    ],
    [
      "https://photos.app.goo.gl/GvyQND53UQbxKsAA6?invite=private#top",
      "outbound:photos.app.goo.gl",
    ],
    [
      "https://scottcarneyphotography.com/",
      "outbound:scottcarneyphotography.com",
    ],
    [
      "http://scottcarneyphotography.com/some/page?x=1",
      "outbound:scottcarneyphotography.com",
    ],
  ])("names %s by its hostname alone", async (href, name) => {
    const { outboundEvent } = await load();
    expect(outboundEvent(href)).toBe(name);
  });

  it.each([
    [
      "https://www.everymomentcaptured.co.uk/",
      "outbound:everymomentcaptured.co.uk",
    ],
    ["https://example.com:8443/a/b?c=d", "outbound:example.com"],
  ])("names %s by its hostname alone", async (href, name) => {
    const { outboundEvent } = await load();
    expect(outboundEvent(href)).toBe(name);
  });

  it.each([
    "mailto:laura@example.com",
    "tel:01234",
    "javascript:void(0)",
    "/",
    "#videos",
    `${window.location.origin}/rsvp?invite=guest-details`,
  ])("does not count %s", async (href) => {
    const { outboundEvent } = await load();
    expect(outboundEvent(href)).toBeUndefined();
  });
});
