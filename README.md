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

The page sends one GoatCounter page view per load, using the pathname alone. Query strings and fragments are never sent, so an old invitation link counts as a plain visit to `/`. No film plays or link clicks are recorded.

Set `NEXT_PUBLIC_GOATCOUNTER_ENDPOINT` (for example `https://<site-code>.goatcounter.com/count`) in Vercel for Production only. Without it, previews, local builds and the default test run send nothing. CI sets a fake endpoint so the Playwright tests can check the page views against a stubbed script.

Keep individual pageview collection off in GoatCounter. Once a month, download the full aggregate JSON ZIP from the site's settings and save it in a private folder outside this repository, named by site and export date.

## Deployment

Vercel deploys pushes to `main` to https://www.wedding-race.com/. Check the confetti button on the live site as it only works on the wedding domain.
