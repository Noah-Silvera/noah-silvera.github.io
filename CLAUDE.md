# resume-site

Astro static site for https://noahsilvera.com (GitHub repo `Noah-Silvera/noah-silvera.github.io`, public; its Pages custom domain is set in the repo settings, DNS is at Porkbun). Nested jj repo under `~/servers`.

- Blog (re-plan 2026-12-03): `src/pages/index.astro` lists the `posts` collection (`src/content/posts/*.md`: title, date, summary, state), `posts/[id].astro` renders each, `about.astro`, `projects/index.astro` (plain list from the `projects` collection; the public build shows only `status: public` entries with a repo), `404`. Internal drafts, fact sheets and shelved design candidates are kept out of this (public) repo, in `~/research/resume-site-private-2026-12-27/`. Fixture env overrides: `PORTFOLIO_PAGES_DIR`, `PORTFOLIO_POSTS_DIR`, `PORTFOLIO_PROJECTS_DIR`.
- Test: `pnpm test` (Playwright against `astro preview`, spec in `tests/`).
- `public/robots.txt` is `Disallow: /` until the owner approves going public. Pages is on: a push to `main` deploys. Never flip the repo public, enable Pages or change robots.txt yourself.
- Privacy: architecture only; no real names, amounts, addresses or household members; synthetic screenshots only. The owner writes the copy; agents supply fact sheets.
- Plain blog theme.

## Read when

| Topic (original headings) | File | Read when |
|---|---|---|
| Build modes and page states | [`docs/build-modes.md`](docs/build-modes.md) | Before adding or editing a page or post, changing its `state`, or building or rebuilding staging. **Only the owner moves a page to `live`; agents go up to `approved` only with her recorded approval.** |
| Portfolio-log import | [`docs/portfolio-log-import.md`](docs/portfolio-log-import.md) | Before importing `docs/portfolio-log/` entries into the projects collection. |
