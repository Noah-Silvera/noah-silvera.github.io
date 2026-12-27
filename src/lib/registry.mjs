// Page registry: one markdown file per page in src/content/pages (or PORTFOLIO_PAGES_DIR), whose frontmatter
// `state` drives what each build emits. Plain .mjs so astro.config.mjs can use it before Astro loads.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const STATES = ['mock', 'interviewed', 'approved', 'live'];

export function pagesDir(root = process.cwd()) {
  return process.env.PORTFOLIO_PAGES_DIR || join(root, 'src', 'content', 'pages');
}

export function postsDir(root = process.cwd()) {
  return process.env.PORTFOLIO_POSTS_DIR || join(root, 'src', 'content', 'posts');
}

export function projectsDir(root = process.cwd()) {
  return process.env.PORTFOLIO_PROJECTS_DIR || join(root, 'src', 'content', 'projects');
}

export function parseFrontmatter(text, file = '') {
  const m = text.match(/^---\n([\s\S]*?)\n---/);
  if (!m) throw new Error(`${file}: missing frontmatter`);
  const data = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (kv) data[kv[1]] = kv[2].replace(/^"(.*)"$/, '$1');
  }
  return data;
}

// Posts are pages too: each `posts/<slug>.md` is registered at /posts/<slug>/ with its own `state`.
function readPosts(dir) {
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((f) => {
      const d = parseFrontmatter(readFileSync(join(dir, f), 'utf8'), f);
      if (!d.title) throw new Error(`${f}: title is required`);
      if (!STATES.includes(d.state)) throw new Error(`${f}: state must be one of ${STATES.join(', ')}, got "${d.state}"`);
      const slug = f.replace(/\.md$/, '');
      return { slug, title: d.title, route: `/posts/${slug}/`, state: d.state, kind: 'post' };
    });
}

export function readRegistry(dir = pagesDir(), postDir = postsDir()) {
  return [...readPages(dir), ...readPosts(postDir)];
}

function readPages(dir) {
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((f) => {
      const d = parseFrontmatter(readFileSync(join(dir, f), 'utf8'), f);
      if (!d.title || !d.route) throw new Error(`${f}: title and route are required`);
      if (!STATES.includes(d.state)) throw new Error(`${f}: state must be one of ${STATES.join(', ')}, got "${d.state}"`);
      return { slug: f.replace(/\.md$/, ''), title: d.title, route: d.route, state: d.state };
    });
}

export function siteMode() {
  return process.env.SITE_MODE === 'staging' ? 'staging' : 'public';
}

// Route -> output html path inside the build dir.
export function htmlPathFor(route) {
  if (route === '/404') return '404.html';
  return route === '/' ? 'index.html' : `${route.replace(/^\/|\/$/g, '')}/index.html`;
}
