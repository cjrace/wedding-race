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

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
