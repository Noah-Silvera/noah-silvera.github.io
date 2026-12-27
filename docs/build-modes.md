# resume-site build modes and page states

## Build modes and page states

- Every page has a registry file `src/content/pages/<slug>.md` (each post is registered automatically at `/posts/<slug>/` from its own `state`) with `title`, `route` and `state: mock | interviewed | approved | live` (schema checked at build; an unknown state fails it). Only the owner moves a page to `live`; agents go up to `approved` only with her recorded approval. Read `docs/portfolio-content/decisions.md` in the servers repo first.
- `npm run build` is the **public** build (what GitHub Pages ships): it keeps only `state: live` pages, so it is empty until the first go-live.
- `npm run build:staging` (`SITE_MODE=staging`, output `dist-staging/`) emits every page plus `/status`, a table of every page and its state. Caddy serves it at `https://portfolio-staging.wheneverbaby.ca` behind Authentik (user noah only). Rebuild after content changes; the dir is gitignored. Owner (2026-11-20): sessions may rebuild staging any time, no request needed: from a leased sub-workspace run `SITE_MODE=staging npx astro build --outDir /home/claude-agent/servers/resume-site/dist-staging` (symlink the shared `node_modules` in, remove it after).
- `PORTFOLIO_PAGES_DIR` overrides the registry dir (used by `tests/modes.spec.ts` fixtures).
