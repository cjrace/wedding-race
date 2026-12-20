[![Automated tests](https://github.com/cjrace/wedding-race/actions/workflows/automated-tests.yml/badge.svg)](https://github.com/cjrace/wedding-race/actions/workflows/automated-tests.yml)
[![Code style: prettier](https://img.shields.io/badge/code_style-prettier-ff69b4.svg?style=flat)](https://github.com/prettier/prettier)

# Wedding Race

The final version of our wedding website, reflecting back on the day itself. Old invitations redirect to the homepage.

## Running locally

Install Node.js and Yarn, then run `yarn install` and `yarn dev`. The albums and mini-moon story are available without any settings.

For local review, put the two films in `public/preview/wedding.mp4` and `public/preview/mini-moon.mp4` before starting the server or building. Git ignores this folder. The server can still serve these files directly, so keep review builds local.

## Publishing the films

Set the public Mux playback IDs in Vercel for Preview and Production before building. For local testing, copy the settings from `.env.example` into `.env.local`. Playback IDs take precedence over local files. The page hides missing films and loads each player on demand. Starting another film returns the previous one to its cover.

| Item               | Settings                                                                 | Images under `public/memories/` |
| ------------------ | ------------------------------------------------------------------------ | ------------------------------- |
| Wedding slideshow  | `WEDDING_PLAYBACK_ID`                                                    | `wedding.webp`                  |
| Mini-moon          | `MINI_MOON_PLAYBACK_ID`                                                  | `mini-moon.webp`                |
| Molly’s highlights | `HIGHLIGHTS_PLAYBACK_ID` and `HIGHLIGHTS_DURATION` (minutes and seconds) | `highlights.webp`               |

The four video albums link directly to Google Photos. Their links, covers and video counts are in `app/(home)/_media.ts`. Update the counts if the albums change.

For a vertical highlights film, set `HIGHLIGHTS_ORIENTATION=portrait`. Use three 9:16 frames from the clip. The centre frame is `highlights.webp`, with `highlights-left.webp` and `highlights-right.webp` either side on larger screens. For a horizontal replacement, set `HIGHLIGHTS_ORIENTATION=landscape` and use one 16:9 cover.

## Link preview

Social media and messaging apps show `app/opengraph-image.jpg` when someone shares the site. Keep it at 1200 × 630 pixels and under 300 KB, and update the description in `app/opengraph-image.alt.txt` if the picture changes.

## Tests

Run `yarn test` to format the code, run ESLint and Jest, build the site and run Playwright. GitHub Actions uses test playback IDs and a mock player. Check the actual films in the Vercel preview before merging.

## Analytics

The page sends one GoatCounter page view per load, using the pathname alone. GoatCounter's script also sends any query string, but `proxy.ts` removes it from old invitation links, so one counts as a plain visit to `/`. Fragments are never sent.

Film plays, confetti presses and link clicks are counted as events, through `trackEvent` in `components/analytics.ts`. It sends only the fixed names in its allowed list, so nothing variable (playback IDs, full links, paths or query strings) goes into one:

- `film-play:wedding`, `film-play:mini-moon` and `film-play:highlights`, when a film's play button is pressed. Each `Film` takes a fixed `name` prop for this, because the `useId()` it uses to track playback changes between loads.
- `confetti:throw`, when the confetti button is pressed. Every press is counted, even from the same visit.
- `album-open:getting-ready`, `ceremony-and-reception`, `speeches`, `first-dance`, `wedding-album` and `through-your-eyes`, when that Google Photos album is opened. Each `PageCard` takes a fixed `event` name, because the albums' links are private and must never be sent.
- `outbound:<hostname>` for any other link to another site: `outbound:scottcarneyphotography.com` and `outbound:everymomentcaptured.co.uk` for the credits. `components/outboundlinks.tsx` listens for clicks and middle-clicks on the whole page, so any link added later is counted too. It uses the hostname alone, with any leading `www.` removed, checked against a strict pattern, and ignores links within the site and non-web links such as `mailto:`.

An event sent before GoatCounter's script has loaded waits in a short queue and is sent after the page view. A blocked script is ignored. Like the page view, events send nothing unless the endpoint variable is set. GoatCounter's session handling counts a repeated event from the same visit only once, so every event is sent with its `no_session` option and each play, press and link click counts. Page views keep the session handling, so reloading the page is still one visit. Replaying a film inside its player sends nothing.

Set `NEXT_PUBLIC_GOATCOUNTER_ENDPOINT` (for example `https://<site-code>.goatcounter.com/count`) in Vercel for Production only. Without it, previews, local builds and the default test run send nothing. CI sets a fake endpoint so the Playwright tests can check the page views against a stubbed script.

Keep individual pageview collection off in GoatCounter. Once a month, download the full aggregate JSON ZIP from the site's settings and save it in a private folder outside this repository, named by site and export date.

## Deployment

Vercel deploys pushes to `main` to https://www.wedding-race.com/. Check the confetti button on the live site as it only works on the wedding domain.
