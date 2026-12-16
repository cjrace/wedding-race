# AGENTS.md

## Commands

```bash
yarn install        # Install dependencies
yarn dev            # Start development server
yarn lint           # Run ESLint
yarn pretty         # Format with Prettier
yarn jest           # Run Jest unit tests only
yarn jest <path>    # Run a single test file
yarn playwright test # Run E2E tests only (requires a built app)
yarn test           # Format files, lint, run Jest, build and run Playwright
yarn run            # List all available scripts
```

## Assurance

Run `yarn test` after all changes. It formats files in place.

## Architecture

The Next.js App Router builds the wedding homepage from `app/(home)/page.tsx`.

- `app/(home)/_media.ts` selects films and the gallery at build time. See `.env.example` and the README for settings.
- `components/film.tsx` shares playback across the films. Keep all films in one `FilmGroup`.
- `public/memories/` contains the cover images. Keep local MP4s in the ignored `public/preview/` folder.
- `proxy.ts` redirects old invitation links to the homepage and removes guest details from the URL.
- `styles/` contains CSS modules and the Mantine 9 theme. PostCSS settings live in `postcss.config.cjs`.

## Testing notes

Component tests live in `components/tests/`. Playwright tests in `playwright-tests/` run against `node .next/standalone/server.js` in Chromium, Firefox and Mobile Chrome.

Jest uses jsdom with `jest.setup.cjs` providing mocks for `matchMedia` and `ResizeObserver`. Path alias `@/` maps to the repo root in both TypeScript and Jest.
