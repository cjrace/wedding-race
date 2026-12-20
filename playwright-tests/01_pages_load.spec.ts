import { test, expect, type Page } from "@playwright/test";
import { existsSync } from "node:fs";

// Serve the local build under the wedding hostname and stub the external script.
async function openWeddingSite(page: Page) {
  const origin = "https://www.wedding-race.com";
  await page.route(origin + "/**", async (route) => {
    // Lazy images can be cancelled while the local server prepares them.
    if (route.request().resourceType() === "image") {
      return route.fulfill({
        contentType: "image/svg+xml",
        body: '<svg xmlns="http://www.w3.org/2000/svg"/>',
      });
    }
    const url = new URL(route.request().url());
    const response = await page.request.get(url.pathname + url.search);
    await route.fulfill({ response });
  });
  await page.route("https://run.confettipage.com/here.js", (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: `window.ConfettiPage = { play() {
        const root = document.documentElement;
        root.dataset.plays = Number(root.dataset.plays || 0) + 1;
      }};`,
    }),
  );
  await page.goto(origin);
}

test.beforeEach(async ({ page }) => {
  // Keep the test build from reaching the real GoatCounter script.
  await page.route("https://gc.zgo.at/count.js", (route) =>
    route.fulfill({ contentType: "application/javascript", body: "" }),
  );
});

test.afterEach(async ({ page }) => {
  // Let any outstanding local responses finish before Playwright closes the page.
  await page.unrouteAll({ behavior: "wait" });
});

test("preview hosts do not load the domain-restricted confetti script", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Confetti on the live site only" }),
  ).toBeDisabled();
  await expect(page.locator("script[data-confetticode]")).toHaveCount(0);
});

test("shows the closing page and the two distinct albums", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Wedding Race");
  await expect(page.locator("meta[name=robots]")).toHaveAttribute(
    "content",
    /noindex/,
  );
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Laura and Cam",
  );
  await expect(
    page.getByRole("link", { name: /The wedding album/ }),
  ).toHaveAttribute("href", "https://photos.app.goo.gl/gc5vdaCYwy3npfW78");
  await expect(
    page.getByRole("link", { name: /Through your eyes.*add yours/ }),
  ).toHaveAttribute("href", "https://photos.app.goo.gl/GvyQND53UQbxKsAA6");
  await expect(
    page.getByText(
      "From Hull to Doncaster, and all the way to Hartlepool, we made sure Lola saw the finest parts of the country!",
    ),
  ).toBeVisible();
  const photos = page.getByRole("region", { name: "The photographs" });
  await expect(
    photos.getByRole("link", { name: "Scott Carney Photography" }),
  ).toHaveAttribute("href", "https://scottcarneyphotography.com/");
  await expect(photos.getByRole("link", { name: /add yours/ })).toHaveCount(1);
  await expect(page.getByText("Guest Information")).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("shared links show the preview image", async ({ page, request }) => {
  await page.goto("/");
  const image = page.locator('meta[property="og:image"]');
  await expect(image).toHaveAttribute("content", /^https?:.*opengraph-image/);
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
    "content",
    /^https?:.*opengraph-image/,
  );
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    "content",
    "summary_large_image",
  );
  const url = new URL((await image.getAttribute("content"))!);
  const response = await request.get(url.pathname + url.search);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("image/jpeg");
  // WhatsApp can drop larger preview images.
  expect((await response.body()).length).toBeLessThan(300_000);
});

test("the shortcuts match the available sections in reading order", async ({
  page,
}) => {
  await page.goto("/");
  const navigation = page.getByRole("navigation", { name: "On this page" });
  await expect(navigation).toBeInViewport({ ratio: 1 });
  const links = navigation.getByRole("link");
  const targets = await links.evaluateAll((items) =>
    items.map((link) => link.getAttribute("href")),
  );
  const headings = await page
    .locator("main section > h2")
    .evaluateAll((items) => items.map(({ id }) => "#" + id));
  expect(targets).toEqual(headings);
  expect(targets.slice(-2)).toEqual(["#photos", "#trip"]);
  if (targets.includes("#our-day")) {
    expect(targets.at(-3)).toBe("#our-day");
  }
  for (const [index, target] of headings.entries()) {
    await links.nth(index).click();
    await expect(page.locator(target)).toBeInViewport();
  }
});

test("confetti responds to the keyboard and respects reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openWeddingSite(page);
  const confetti = page.getByRole("button", { name: /confetti/i });
  await expect(confetti).toBeEnabled();
  await confetti.press("Enter");
  await expect(
    page.getByRole("button", { name: "Another handful!" }),
  ).toBeVisible();
  await expect(page.locator("html")).not.toHaveAttribute("data-plays");
});

test("replays the original custom ConfettiPage effect on request", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openWeddingSite(page);
  const script = page.locator(
    'script[src="https://run.confettipage.com/here.js"]',
  );
  await expect(script).toHaveAttribute("data-trigger", "custom");
  await expect(script).toHaveAttribute(
    "data-confetticode",
    /^U2FsdGVkX19hqXvA5xDZGLUX/,
  );
  await expect(page.locator("html")).not.toHaveAttribute("data-plays");
  await page.getByRole("button", { name: /confetti/i }).click();
  await expect(page.locator("html")).toHaveAttribute("data-plays", "1");
  await page.getByRole("button", { name: "Another handful!" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-plays", "2");
});

test("links to the four Google Photos video albums in wedding day order", async ({
  page,
}) => {
  await page.goto("/");
  const albums = page
    .getByRole("group", { name: /Google Photos/ })
    .getByRole("link");
  const expected = [
    ["Getting ready 81 snippets", "b92NuHKJ1XZ2dXYU7"],
    ["Ceremony and reception 307 snippets", "AEpwAW65nKqn8cb47"],
    ["The speeches 4 videos", "uweqJsxL48PS24YE8"],
    ["First dance and cake cutting 2 videos", "tzQZgYkt353Zkkxj9"],
  ];
  await expect(albums).toHaveCount(expected.length);
  for (const [index, [name, id]] of expected.entries()) {
    await expect(albums.nth(index)).toHaveAccessibleName(name);
    await expect(albums.nth(index)).toHaveAttribute(
      "href",
      `https://photos.app.goo.gl/${id}`,
    );
  }
  const columns = await albums.evaluateAll(
    (links) =>
      new Set(links.map((link) => link.getBoundingClientRect().left)).size,
  );
  expect(columns).toBe(page.viewportSize()!.width <= 760 ? 2 : 4);
});

test("loads one film at a time and restores the previous cover", async ({
  page,
}) => {
  await page.route("https://player.mux.com/**", (route) =>
    route.fulfill({ contentType: "text/html", body: "Player" }),
  );
  await page.goto("/");
  const players = page.locator("video, iframe");
  await expect(players).toHaveCount(0);
  const play = page.getByRole("button", { name: /^Play / });
  if (process.env.HIGHLIGHTS_PLAYBACK_ID && process.env.HIGHLIGHTS_DURATION) {
    await expect(
      page.getByRole("button", { name: /Play Wedding highlights/ }),
    ).toBeVisible();
  }
  if (
    process.env.WEDDING_PLAYBACK_ID ||
    existsSync("public/preview/wedding.mp4")
  ) {
    await expect(
      page.getByRole("button", { name: /Play Our wedding day/ }),
    ).toBeVisible();
  }
  if (
    process.env.MINI_MOON_PLAYBACK_ID ||
    existsSync("public/preview/mini-moon.mp4")
  ) {
    await expect(
      page.getByRole("button", { name: /Play Our mini-moon/ }),
    ).toBeVisible();
  }
  const labels = await play.evaluateAll((buttons) =>
    buttons.map((button) => button.getAttribute("aria-label")!),
  );
  const size = (element: Element) => [
    element.clientWidth,
    element.clientHeight,
  ];
  if (labels.length > 1) labels.push(labels[0]);
  let previous;
  for (const name of labels) {
    const button = page.getByRole("button", { name, exact: true });
    const cover = await button.evaluate(size);
    await button.click();
    await expect(players).toHaveCount(1);
    await expect(button).toHaveCount(0);
    if (previous) await expect(previous).toBeVisible();
    expect(await players.evaluate(size)).toEqual(cover);
    previous = button;
  }
});

test("films fit the screen on a phone held sideways", async ({ page }) => {
  for (const viewport of [
    { width: 667, height: 375 },
    { width: 844, height: 390 },
    { width: 932, height: 430 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto("/");
    for (const film of await page
      .getByRole("button", { name: /^Play / })
      .all()) {
      await film.scrollIntoViewIfNeeded();
      const box = (await film.boundingBox())!;
      expect(box.height).toBeLessThanOrEqual(viewport.height * 0.9 + 1);
      expect(box.width).toBeLessThanOrEqual(viewport.width);
    }
  }
});

test("old links redirect directly home without invite details", async ({
  request,
}) => {
  for (const path of [
    "rsvp",
    "rsvp/abc",
    "guest-information",
    "guest-information/abc",
    "venue",
    "faqs",
  ]) {
    const response = await request.get("/" + path + "?source=email&code=abc", {
      maxRedirects: 0,
    });
    expect(response.status()).toBe(308);
    const location = new URL(response.headers().location, response.url());
    expect(location.pathname + location.search).toBe("/");
  }
});

test("the old APIs no longer accept submissions", async ({ request }) => {
  for (const path of ["checkInvite", "spotify-add"]) {
    const response = await request.post("/api/" + path, { data: {} });
    expect([404, 405]).toContain(response.status());
  }
});

test.describe("analytics", () => {
  // The build only includes GoatCounter when this is set (CI sets it).
  test.skip(
    !process.env.NEXT_PUBLIC_GOATCOUNTER_ENDPOINT,
    "build has no GoatCounter endpoint",
  );

  // Stands in for GoatCounter's script. Page paths go in __hits and event
  // names in __events, so each can be checked on its own.
  const stub = `window.goatcounter = {
    count(v) { (window[v.event ? "__events" : "__hits"] ||= []).push(v.path); },
  };`;

  async function stubGoatCounter(page: Page) {
    await page.route("https://gc.zgo.at/count.js", (route) =>
      route.fulfill({ contentType: "application/javascript", body: stub }),
    );
  }

  const read = (page: Page, key: "__hits" | "__events") =>
    page.evaluate(
      (name) =>
        (window as unknown as Record<string, string[] | undefined>)[name] ?? [],
      key,
    );
  const hits = (page: Page) => read(page, "__hits");
  const events = (page: Page) => read(page, "__events");

  // Links would leave the page, and its record of what was sent with it, so
  // stop them after the page's own listeners have run
  const stayOnPage = (page: Page) =>
    page.evaluate(() =>
      document.addEventListener("click", (event) => event.preventDefault()),
    );

  test("counts the homepage once, without the query string", async ({
    page,
  }) => {
    await stubGoatCounter(page);
    await page.goto("/?invite=guest-details#videos");
    await expect.poll(() => hits(page)).toEqual(["/"]);
    expect(await events(page)).toEqual([]);
  });

  test("an old invitation link counts as the clean homepage only", async ({
    page,
  }) => {
    await stubGoatCounter(page);
    await page.goto("/rsvp?invite=guest-details");
    await expect(page).toHaveURL(/\/$/);
    await expect.poll(() => hits(page)).toEqual(["/"]);
  });

  test("playing each film sends its fixed name, never the playback ID", async ({
    page,
  }) => {
    await stubGoatCounter(page);
    await page.route("https://player.mux.com/**", (route) =>
      route.fulfill({ contentType: "text/html", body: "Player" }),
    );
    await page.goto("/");
    await expect.poll(() => hits(page)).toEqual(["/"]);
    expect(await events(page)).toEqual([]);

    const films = [
      ["Play Wedding highlights", "film-play:highlights"],
      ["Play Our wedding day", "film-play:wedding"],
      ["Play Our mini-moon", "film-play:mini-moon"],
    ];
    const expected: string[] = [];
    for (const [label, name] of films) {
      const button = page.getByRole("button", { name: new RegExp(label) });
      if ((await button.count()) === 0) continue;
      await button.click();
      expected.push(name);
      await expect.poll(() => events(page)).toEqual(expected);
    }
    expect(expected.length).toBeGreaterThan(0);
    expect((await events(page)).join()).not.toMatch(/test-/);
    // Playing sends no further page view
    expect(await hits(page)).toEqual(["/"]);
  });

  test("every confetti press is counted", async ({ page }) => {
    await stubGoatCounter(page);
    await openWeddingSite(page);
    await expect.poll(() => hits(page)).toEqual(["/"]);
    await page.getByRole("button", { name: /confetti/i }).click();
    await page.getByRole("button", { name: "Another handful!" }).click();
    await expect
      .poll(() => events(page))
      .toEqual(["confetti:throw", "confetti:throw"]);
  });

  test("following an album sends its fixed name, and a credit link its hostname", async ({
    page,
  }) => {
    await stubGoatCounter(page);
    await page.goto("/");
    await expect.poll(() => hits(page)).toEqual(["/"]);
    await stayOnPage(page);

    const expected: string[] = [];
    const videoAlbums = page
      .getByRole("group", { name: /Google Photos/ })
      .getByRole("link");
    for (const [index, name] of [
      "album-open:getting-ready",
      "album-open:ceremony-and-reception",
      "album-open:speeches",
      "album-open:first-dance",
    ].entries()) {
      await videoAlbums.nth(index).click();
      expected.push(name);
    }
    const photos = page.getByRole("region", { name: "The photographs" });
    await photos.getByRole("link", { name: /The wedding album/ }).click();
    await photos.getByRole("link", { name: /Through your eyes/ }).click();
    expected.push("album-open:wedding-album", "album-open:through-your-eyes");
    await photos
      .getByRole("link", { name: "Scott Carney Photography" })
      .click();
    expected.push("outbound:scottcarneyphotography.com");
    await expect.poll(() => events(page)).toEqual(expected);

    // The videographer's credit counts too, by hostname only
    await page.getByRole("link", { name: "Every Moment Captured" }).click();
    expected.push("outbound:everymomentcaptured.co.uk");
    await expect.poll(() => events(page)).toEqual(expected);

    // Links within the page send nothing
    await page.getByRole("link", { name: "Albums", exact: true }).click();
    expect(await events(page)).toEqual(expected);
  });

  test("a middle-click on an album is counted, a right-click is not", async ({
    page,
    context,
  }) => {
    await stubGoatCounter(page);
    // The middle-click opens the album in a new tab, which must not reach Google
    await context.route("https://photos.app.goo.gl/**", (route) =>
      route.fulfill({ contentType: "text/html", body: "Album" }),
    );
    await page.goto("/");
    await expect.poll(() => hits(page)).toEqual(["/"]);

    const album = page.getByRole("link", { name: /The wedding album/ });
    await album.click({ button: "right" });
    await album.click({ button: "middle" });
    await expect.poll(() => events(page)).toEqual(["album-open:wedding-album"]);
  });

  test("a play before the script has loaded is sent once it has", async ({
    page,
  }) => {
    let release: () => void = () => undefined;
    const loaded = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route("https://gc.zgo.at/count.js", async (route) => {
      await loaded;
      await route.fulfill({
        contentType: "application/javascript",
        body: stub,
      });
    });
    await page.route("https://player.mux.com/**", (route) =>
      route.fulfill({ contentType: "text/html", body: "Player" }),
    );
    await page.goto("/", { waitUntil: "commit" });
    // Only shown once the page is interactive; an earlier click would be lost
    await expect(
      page.getByRole("button", { name: "Confetti on the live site only" }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: /^Play / })
      .first()
      .click();
    await expect(page.locator("iframe, video")).toHaveCount(1);
    expect(await events(page)).toEqual([]);

    release();
    await expect.poll(() => events(page)).toHaveLength(1);
    expect((await events(page))[0]).toMatch(/^film-play:/);
    expect(await hits(page)).toEqual(["/"]);
  });

  test("a blocked script leaves the page working, with nothing sent", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.route("https://gc.zgo.at/count.js", (route) => route.abort());
    await page.route("https://player.mux.com/**", (route) =>
      route.fulfill({ contentType: "text/html", body: "Player" }),
    );
    await page.goto("/");
    await page
      .getByRole("button", { name: /^Play / })
      .first()
      .click();
    await expect(page.locator("iframe, video")).toHaveCount(1);
    await stayOnPage(page);
    await page
      .getByRole("group", { name: /Google Photos/ })
      .getByRole("link")
      .first()
      .click();
    expect(errors).toEqual([]);
    expect(await events(page)).toEqual([]);
    expect(await hits(page)).toEqual([]);
  });
});
