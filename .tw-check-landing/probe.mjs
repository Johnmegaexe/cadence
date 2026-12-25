import { compile } from '../node_modules/@tailwindcss/node/dist/index.mjs';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const css = fs.readFileSync(path.join(ROOT, 'src/index.css'), 'utf8');
const src = fs.readFileSync(path.join(ROOT, 'src/pages/LandingPage.tsx'), 'utf8');

// Pull every whitespace-delimited token out of every className="..." / `...`
// string in the file. Template fragments and JS identifiers get filtered out
// by only keeping tokens that look like utilities.
const tokens = new Set();
for (const m of src.matchAll(/className=(?:"([^"]*)"|\{`([^`]*)`\}|\{'([^']*)'\})/g)) {
  const body = m[1] ?? m[2] ?? m[3] ?? '';
  for (const t of body.split(/\s+/)) {
    if (!t) continue;
    if (t.includes('${') || t.includes('?') || t.includes('}')) continue;
    tokens.add(t);
  }
}
// Also the class strings held in template-literal branches / consts
for (const m of src.matchAll(/'([a-z0-9][^']*)'/g)) {
  const body = m[1];
  if (!/^[-a-z0-9:[\]/.()%#,_\\ ]+$/i.test(body)) continue;
  for (const t of body.split(/\s+/)) {
    if (t && /^[a-z-]/.test(t) && t.includes('-')) tokens.add(t);
  }
}

const candidates = [...tokens].sort();

// Classes defined in index.css by hand (not Tailwind utilities)
const PLAIN = new Set([
  'antigravity-mesh', 'glass-surface', 'glass-card', 'soft-scroll', 'tabular-nums',
  'touch-target', 'tap-scale', 'overlay-root',
  'animate-check-pop', 'animate-draw-check', 'animate-float-in', 'animate-sheet-up',
  'animate-fade-in', 'animate-aurora', 'animate-aurora-slow', 'animate-shimmer-ring',
  'font-display',
]);

const compiler = await compile(css, { base: ROOT, onDependency: () => {} });
const out = compiler.build(candidates);
fs.writeFileSync(path.join(ROOT, '.tw-check-landing/out.css'), out);

function esc(c) {
  return c.replace(/[.:[\]()%/,#]/g, (m) => '\\' + m);
}

const missing = candidates.filter((c) => !PLAIN.has(c) && !out.includes('.' + esc(c)));
console.log('TOTAL CANDIDATES', candidates.length, 'BYTES', out.length);
console.log('NOT EMITTED:', JSON.stringify(missing, null, 1));

// Ordering checks that matter for this file
function idx(sel) { return out.indexOf(sel); }
const pairs = [
  ['.min-h-13', '.sm\\:min-h-0'],
  ['.text-balance', '.sm\\:text-wrap'],
  ['.text-\\[2rem\\]', '.min-\\[390px\\]\\:text-4xl'],
  ['.min-\\[390px\\]\\:text-4xl', '.sm\\:text-5xl'],
  ['.break-words', '.sm\\:truncate'],
  ['.h-10', '.sm\\:h-auto'],
  ['.pl-\\[max\\(1rem\\,env\\(safe-area-inset-left\\)\\)\\]', '.sm\\:pl-6'],
  ['.pb-14', '.sm\\:pb-16'],
  ['.hidden', '.sm\\:table'],
  ['.flex-1', '.sm\\:flex-initial'],
];
for (const [a, b] of pairs) {
  const ia = idx(a), ib = idx(b);
  console.log(`${ia < ib && ia !== -1 ? 'OK  ' : 'FAIL'} ${a}(${ia}) before ${b}(${ib})`);
}
