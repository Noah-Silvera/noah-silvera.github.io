// After a public build, delete every page whose registry state is not `live` (and /status, which is staging-only).
// A staging build keeps everything. Safe default: any mode other than SITE_MODE=staging is public.
import { rmSync, readdirSync, statSync, writeFileSync } from 'node:fs';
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

// Stand-in for the domain root while the home page is not live, so the bare domain opens the resume.
function redirectPage(site) {
  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Noah Silvera</title>
<meta http-equiv="refresh" content="0; url=/resume/">
<link rel="canonical" href="${new URL('/resume/', site).href}">
<a href="/resume/">Resume</a>
</html>
`;
}

export default function pruneNonLive() {
  let site;
  return {
    name: 'prune-non-live',
    hooks: {
      'astro:config:done': ({ config }) => {
        site = config.site;
      },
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
        if (live.has('resume/index.html') && !live.has('index.html')) {
          writeFileSync(join(out, 'index.html'), redirectPage(site));
        }
      },
    },
  };
}
