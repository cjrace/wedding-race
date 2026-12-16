[![Automated tests](https://github.com/cjrace/wedding-race/actions/workflows/automated-tests.yml/badge.svg)](https://github.com/cjrace/wedding-race/actions/workflows/automated-tests.yml)
[![Code style: prettier](https://img.shields.io/badge/code_style-prettier-ff69b4.svg?style=flat)](https://github.com/prettier/prettier)

# Wedding Race

Laura and Cam’s wedding films, albums and mini-moon. Old invitations redirect to the homepage. Anyone with the link can view it. The page asks search engines to leave it out of their results.

## Running locally

Install Node.js and Yarn, then run `yarn install` and `yarn dev`. The albums and mini-moon story are available without any settings.

For local review, put the two films in `public/preview/wedding.mp4` and `public/preview/mini-moon.mp4` before starting the server or building. Git ignores this folder. The server can still serve these files directly, so keep review builds local.

## Publishing the films

Set the public Mux playback IDs in Vercel for Preview and Production before building. For local testing, copy the settings from `.env.example` into `.env.local`. Playback IDs take precedence over local files. The page hides missing films and loads each player on demand. Starting another film returns the previous one to its cover.

| Item               | Settings                                                                                 | Images under `public/memories/`             |
| ------------------ | ---------------------------------------------------------------------------------------- | ------------------------------------------- |
| Wedding slideshow  | `WEDDING_PLAYBACK_ID`                                                                    | `wedding.webp`                              |
| Mini-moon          | `MINI_MOON_PLAYBACK_ID`                                                                  | `mini-moon.webp`                            |
| Molly’s highlights | `HIGHLIGHTS_PLAYBACK_ID` and `HIGHLIGHTS_DURATION` (minutes and seconds)                 | `highlights.webp`                           |
| More videos        | `VIDEO_FOLDER_URL` for a Google Drive folder with viewer access for anyone with the link | `clip-1.webp`, `clip-2.webp`, `clip-3.webp` |

For a vertical highlights film, set `HIGHLIGHTS_ORIENTATION=portrait`. Use three 9:16 frames from the clip. The centre frame is `highlights.webp`, with `highlights-left.webp` and `highlights-right.webp` either side on larger screens. For a horizontal replacement, set `HIGHLIGHTS_ORIENTATION=landscape` and use one 16:9 cover.

When changing films, update the playback ID, duration and matching images before rebuilding. Check playback, credits and sharing while signed out.

The wedding photo montage uses an excerpt from _Heavenly_ by Cigarettes After Sex. The mini-moon film uses [Just Keep Walking](https://mixkit.co/free-stock-music/indie-pop/#:~:text=Just%20Keep%20Walking) by Michael Ramir C. from Mixkit.

## Tests

Run `yarn test` to format the code, run ESLint and Jest, build the site and run Playwright. GitHub Actions uses test playback IDs and a mock player. Check the actual films in the Vercel preview before merging.

## Deployment

Vercel deploys pushes to `main` to https://www.wedding-race.com/. Check the confetti button on the live site as it only works on the wedding domain.
