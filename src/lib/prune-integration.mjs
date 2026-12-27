// After a public build, delete every page whose registry state is not `live` (and /status, which is staging-only).
// A staging build keeps everything. Safe default: any mode other than SITE_MODE=staging is public.
import { rmSync, existsSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { readRegistry, htmlPathFor, siteMode } from './registry.mjs';

function removeEmptyDirs(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) {
      removeEmptyDirs(p);
      if (readdirSync(p).length === 0) rmSync(p, { recursive: true });
    }
  }
}

export default function pruneNonLive() {
  return {
    name: 'prune-non-live',
    hooks: {
      'astro:build:done': ({ dir }) => {
        if (siteMode() === 'staging') return;
        const out = fileURLToPath(dir);
        const live = new Set(readRegistry().filter((p) => p.state === 'live').map((p) => htmlPathFor(p.route)));
        const walk = (d) => {
          for (const f of readdirSync(d)) {
            const p = join(d, f);
            if (statSync(p).isDirectory()) walk(p);
            else if (f.endsWith('.html') && !live.has(p.slice(out.length).replace(/\\/g, '/'))) rmSync(p);
          }
        };
        walk(out);
        removeEmptyDirs(out);
      },
    },
  };
}
