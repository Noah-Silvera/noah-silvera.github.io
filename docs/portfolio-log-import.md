# resume-site portfolio-log import

## Portfolio-log import

`node scripts/import-portfolio-log.mjs [--src docs/portfolio-log] [--out src/content/projects]` (test: `node --test scripts/import-portfolio-log.test.mjs`) copies only `status: approved` entries of the servers repo's `docs/portfolio-log/` into the projects collection as `staged` cards, and exits 1 without writing on any privacy hit. The owner writes the copy and sets `approved`; nothing is `live` until the owner flips the page (public-flip gate in plan MASTER step 6).
