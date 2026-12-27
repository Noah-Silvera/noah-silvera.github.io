import { defineConfig } from 'astro/config';
import pruneNonLive from './src/lib/prune-integration.mjs';
import { readRegistry } from './src/lib/registry.mjs';

readRegistry(); // validates every page's frontmatter (state enum) before any build

// User site: served from the root of https://noah-silvera.github.io
// SITE_MODE=staging builds every page plus /status (served behind Authentik); anything else is the public
// build, which keeps only pages whose frontmatter `state` is `live`.
export default defineConfig({
  site: 'https://noah-silvera.github.io',
  trailingSlash: 'always',
  // Inline every stylesheet: the PDF step prints the built page from file://, where /_astro/... links do not resolve.
  build: { format: 'directory', inlineStylesheets: 'always' },
  integrations: [pruneNonLive()],
});
