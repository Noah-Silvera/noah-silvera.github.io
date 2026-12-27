#!/usr/bin/env /usr/bin/node
// import-portfolio-log: copy `status: approved` entries from the servers repo's docs/portfolio-log/
// into this site's `projects` content collection (status "staged"). Any privacy hit in an approved
// entry fails the whole import before anything is written. Draft and owner-reviewed entries are skipped.
// Usage: node scripts/import-portfolio-log.mjs [--src <dir>] [--out <dir>]   (exit 1 on a privacy hit)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isMain } from '../../scripts/lib/is-main.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_SRC = path.join(HERE, '..', '..', 'docs', 'portfolio-log');
const DEFAULT_OUT = path.join(HERE, '..', 'src', 'content', 'projects');
const ORDER_BASE = 100; // log-derived cards sort after the hand-ordered ones

// Privacy rule (sub-plan A) plus the scrub list (sub-plan J).
export const SCRUB = [
  [/\/home\/[a-z0-9_-]+/i, 'home-directory path'],
  [/\b[a-z0-9-]+\.wheneverbaby\.ca\b|\bwheneverbaby\.ca\b/i, 'private host name'],
  [/\bsk-[a-z0-9_-]{16,}|\bghp_[a-z0-9]{20,}|\bxox[abp]-[a-z0-9-]{10,}|\bBearer\s+[a-z0-9._-]{16,}/i, 'token'],
  [/\b(?:Noah|Silvera)\b/, 'personal name'],
  [/[\w.+-]+@[\w-]+\.[\w.-]+/, 'email address'],
];

function parse(src) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) return null;
  const fm = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) fm[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^["']|["']$/g, '');
  }
  return { fm, body: src.slice(m[0].length).replace(/^\n+/, '') };
}

const q = (s) => JSON.stringify(s);

export function summaryOf(body) {
  const m = body.match(/^#### Problem\s*\n+\s*[-*]\s+(.+)$/m);
  return (m ? m[1] : '').trim().slice(0, 200);
}

export function importPortfolioLog(srcDir, outDir) {
  const names = fs.existsSync(srcDir)
    ? fs.readdirSync(srcDir).filter((n) => n.endsWith('.md') && n !== 'README.md').sort()
    : [];
  const approved = [];
  const errors = [];
  for (const n of names) {
    const text = fs.readFileSync(path.join(srcDir, n), 'utf8');
    const p = parse(text);
    if (!p || p.fm.status !== 'approved') continue;
    for (const [re, label] of SCRUB) if (re.test(text)) errors.push(`${n}: privacy hit (${label})`);
    approved.push({ n, ...p });
  }
  if (errors.length) return { written: [], errors };
  fs.mkdirSync(outDir, { recursive: true });
  const written = approved.map(({ n, fm, body }, i) => {
    const out = `---\ntitle: ${q(fm.title)}\nsummary: ${q(summaryOf(body) || fm.title)}\norder: ${ORDER_BASE + i}\nstatus: "staged"\n---\n\n${body}`;
    fs.writeFileSync(path.join(outDir, n), out);
    return n;
  });
  return { written, errors };
}

if (isMain(import.meta.url)) {
  const a = process.argv.slice(2);
  const get = (k, d) => (a.includes(k) ? a[a.indexOf(k) + 1] : d);
  const { written, errors } = importPortfolioLog(get('--src', DEFAULT_SRC), get('--out', DEFAULT_OUT));
  for (const e of errors) console.error(`import-portfolio-log ${e}`);
  if (errors.length) process.exit(1);
  console.log(`imported ${written.length} approved entr${written.length === 1 ? 'y' : 'ies'}`);
}
