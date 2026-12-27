# TODO Archive

### [ARCHIVED] Idea: OSS portfolio I: context engineering (packs, byte caps, graphify, memory, usage handoff) — PLANNED (2026-10-30) (completed 2026-12-03)

**Status:** INTERVIEWED (2026-11-04), describe-only: no extraction or repo; next: step 2 (fact sheet).
**From:** split from "Open-source portfolio and AI resume: index of extraction sub-plans" (read its Original prompt and inherited rules first)
**Content decisions (owner, 2026-11-12):** read `docs/portfolio-content/decisions.md` before writing or reviewing any page or fact sheet for this plan, and append every owner review of it there. Pages in state `approved` or `live` carry `decisions_checked: <date>`.
**Tags:** kind:feature, priority:P2, size:M
**Goal:** Publish how this system keeps each agent's context small and relevant: per-app context packs and a folder manifest, CLAUDE.md byte caps enforced by lint, a "Read when" index pattern instead of eager docs, graphify knowledge graphs queried before reading files, typed memory stores, and the usage-limit handoff. Revised 2026-11-04: write-up only, no tools released (see decisions).
**How to run:** launch with **Interview** in ops-ref. Step 1 is the interview.

**Facts gathered (2026-10-30):**
- Packs:
  - Docs: `docs/agent-reference/app-packs.md`.
  - Code: `claude-launcher/folder-manifest.json`, `compose-profile.mjs`, `profile-*.mjs`, `claude-launcher/hooks/` and `scripts/pack-lint.mjs`.
- Byte caps: `scripts/context-budget.mjs` and `docs/agent-reference/context-budget.md`. These overlap with E, so decide which plan owns the code and have the other link to it.
- Graphify: `graphify-mcp/index.js` (117 LOC) and the `graphify` skill.
- Memory: `docs/agent-reference/memory.md` and `scripts/memory-migrate.mjs`.
- Handoff:
  - Code: `claude-launcher/usage-handoff.js` (380), `usage-window.js` and `hooks/usage-handoff-inject.sh`.
  - Docs: `docs/agent-reference/usage-handoff.md`, plus the `handoff` skill.
- The related live plan "Reduce baseline context for AI coding sessions (window/tier profiles)" holds measurements that can go into the write-up.

**Interview decisions (owner, 2026-11-04):**
- **Describe only.** No extraction, repo or J export. The byte-cap tool is E's `context-budget` plugin, so this plan links to it and does not own that code.
- **What ships:** bullet-point fact sheets (the owner writes the copy) for a context-engineering component page in B's hub: per-app context packs and the folder manifest, CLAUDE.md byte caps enforced by lint, the "Read when" index pattern, graphify queried before reading files, typed memory stores and the usage-limit handoff.
- **Numbers that may be published (the owner sees the actual figures first):** baseline context bytes before and after, and handoff and session counts. The MCP memory footprint stays private.
- **Copy (index rule):** the owner writes the copy; the agent supplies bullet-point fact sheets. There is no repo link for I.

**Plan:**
- [x] [app: __root__] Step 1 — Interview. Done 2026-11-04; decisions above.
- [x] [integration: __root__, resume-site] Step 2 — Gather the measurements and history (delegate the sweep to `Explore`; use the measurements in "Reduce baseline context for AI coding sessions"). Write bullet-point fact sheets in `docs/portfolio-log/2026-11-context-engineering.md` (format: `docs/portfolio-log/README.md`). Scrub host values per the inherited rules. Owner reviews the figures.
- [x] [integration: __root__, resume-site] Step 3 — Hand the fact sheet to B's component pages (B steps 4-5), linking E's `context-budget` plugin once public. The owner writes the copy.

### [ARCHIVED] Idea: Finish OSS portfolio D step 4c (skedpal local port): action + reclassify remain — PLANNED (2026-12-08) (completed 2026-12-10)

Stuck-step investigation: the executor session for step 8 left no log. Only `list` landed (zsykpzlxullz, puzwtxzyntvs); `ai_suggestions/server/src/localModules/skedpal.js` still says action/reclassify stay on Windmill. Remaining is too big for one session (windmill action.ts is 735 lines plus 1233 lines of tests). Split it.

- [x] [integration: ai_suggestions, resume-site] Step 1 — Port skedpal `reclassify` and `options`/`start_on` helpers to the local module, red first.
- [x] [integration: ai_suggestions, resume-site] Step 2 — Port skedpal `action` simple paths (reject, send_back, undo and history).
- [x] [integration: ai_suggestions, resume-site] Step 3 — Port skedpal `action` approve paths, switch skedpal to local on beta, and book the dated Windmill-script retirement follow-up.

### [ARCHIVED] Idea: OSS portfolio F: concurrency toolkit for many agents on one host (test-lock, leases, jj workspace per session) — PLANNED (2026-10-30) (completed 2026-12-03)

**Tags:** kind:feature, priority:P2, size:M

**Status:** INTERVIEWED (2026-11-04), describe-only: no extraction or repo; next: step 2 (the fact sheet).
**From:** split from "Open-source portfolio and AI resume: index of extraction sub-plans" (read its Original prompt and inherited rules first)
**Content decisions (owner, 2026-11-12):** read `docs/portfolio-content/decisions.md` before writing or reviewing any page or fact sheet for this plan, and append every owner review of it there. Pages in state `approved` or `live` carry `decisions_checked: <date>`.
**Goal (revised 2026-11-04: describe only, see decisions):** Originally: release the tools that let many coding agents share one machine without stepping on each other: host-wide test serialization through PATH shims, a session mutex and workspace leases, and the one-jj-workspace-per-session pattern with merge-on-exit. This is the most self-contained candidate, so it is the recommended first code release.
**How to run:** launch with **Interview** in ops-ref. Step 1 is the interview.

**Facts gathered (2026-10-30):**
- `scripts/test-lock/` (about 1.5k LOC; ADR 0043; `README.md`):
  - Parts: 15 PATH shims in `bin/`, `lib/lock.sh` (645), `classify.sh`, `shim.sh`, `watchdog.sh`, `status.sh`, `stats.sh`.
  - Locking: a 3-slot flock gate where heavy runs take 2 slots, plus a waiter registry.
  - Isolation: a private TMPDIR and host-pressure detection.
  - Couplings: 4 files hardcode home paths, and it uses `/var/tmp`. The bypass blocker is `scripts/hooks/test-lock-guard.sh` (436).
  - Related live plans: "Close the remaining test-lock bypasses…" and "Test-lock learns from run history…". Extract after they settle, or carry them along.
- `claude-launcher/mutex.js` (107, no host coupling), `workspace-lease.js` (130) and `workspace-ownership.js` (121) are easy to extract. `workspace.js` (2200) is entangled with the launcher, so publish the pattern rather than the code.
- `scripts/merge-now.sh` (153, no home path), `merge-heal.sh` and `new-agent-workspace.sh` cover jj workspace merging (`docs/agent-reference/jj-workspaces.md`).

**Interview decisions (owner, 2026-11-04):**
- **Describe, don't build.** Similar infrastructure already exists elsewhere, so building out a package is not worth the effort. The value is describing the pattern for job purposes. No `agent-lanes` (or other) package, repo, npm publish, guard plugin or J export. (The owner had first picked the name `agent-lanes`, Linux-only, test-lock + mutex + leases, with the guard hook as its own plugin; all of that is dropped.)
- **What ships:** a bullet-point fact sheet for a "test serialization and workspace leases" component page in B's hub. The owner writes the copy.
- **Fact sheet content:** the 3-slot flock gate (heavy runs take 2), heavy-run classification, the waiter registry, the watchdog, private TMPDIR and host-pressure detection, the PATH-shim design and why it beats asking agents to cooperate, the bypass-guard lessons from ADR 0043, and the mutex and workspace lease/ownership patterns. Add the one-jj-workspace-per-session and merge-on-exit pattern as its own bullet group.
- **Consequence for J:** F was J's step 7 proving case. J's interview picks another, and the index build order drops F.
- **Copy and links (index rules):** the owner writes the copy; there is no repo link for F.

**Plan:**
- [x] [app: __root__] Step 1 — Interview. Done 2026-11-04; decisions above.
- [x] [integration: __root__, resume-site] Step 2 — Gather the fact sheet (after B's step 2 component map exists): bullets with file and ADR pointers, real numbers (slots, shims, test-lock stats from `stats.sh`, owner sees figures before publish), and one diagram brief. Scrub host paths and live bypass gaps (inherited rule). Save as a draft in `docs/portfolio-log/2026-11-test-serialization.md` (format: `docs/portfolio-log/README.md`). Read-only: never touch the live shims.
- [x] [integration: __root__, resume-site] Step 3 — Hand the fact sheet to B's component pages (B step 4/5). The owner writes the copy.
