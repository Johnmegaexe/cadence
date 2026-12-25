import { compile } from '../node_modules/@tailwindcss/node/dist/index.mjs';
import fs from 'node:fs';
import path from 'node:path';
const ROOT = process.cwd();
const css = fs.readFileSync(path.join(ROOT, 'src/index.css'), 'utf8');

// Every utility actually used across my six files, harvested from source.
const files = [
  'src/components/AuthLayout.tsx','src/pages/LoginPage.tsx','src/pages/SignupPage.tsx',
  'src/pages/ForgotPasswordPage.tsx','src/pages/ResetPasswordPage.tsx','src/pages/ConfigErrorPage.tsx',
];
const set = new Set();
for (const f of files) {
  const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
  for (const m of src.matchAll(/className=(?:"([^"]*)"|\{`([^`]*)`\})/g)) {
    for (const tok of (m[1] ?? m[2]).split(/\s+/)) if (tok && !tok.includes('${')) set.add(tok);
  }
}
const candidates = [...set];
const compiler = await compile(css, { base: ROOT, onDependency: () => {} });
const out = compiler.build(candidates);
fs.writeFileSync(path.join(ROOT, '.tw-check/out2.css'), out);

function escSel(c) {
  let s = '';
  for (const ch of c) s += '.[]()/%,:'.includes(ch) ? '\\' + ch : ch;
  return '.' + s;
}
const missing = candidates.filter((c) => !out.includes(escSel(c)));
console.log('candidates:', candidates.length, 'bytes:', out.length);
console.log('MISSING:', JSON.stringify(missing));

// position of a rule whose selector list contains exactly this class
function pos(c) {
  const sel = escSel(c);
  // bare class selector only: must not be preceded by a tag name (input.text-xs safety net)
  const re = new RegExp('(^|[\\s,{}>])' + sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\w-])', 'g');
  const hits = [...out.matchAll(re)].map((m) => m.index);
  return hits.length ? Math.max(...hits) : -1;
}
const pairs = [
  ['pt-safe','sm:pt-0'],['pb-safe','sm:pb-0'],['pt-safe','sm:pt-4'],['pr-safe','sm:pr-4'],
  ['pt-6','sm:pt-12'],['pb-8','sm:pb-12'],
  ['px-4','sm:p-6'],['pt-8','sm:p-6'],['pb-10','sm:p-6'],
  ['min-h-11','sm:min-h-0'],['p-5','sm:p-9'],
  ['text-[26px]/[1.15]','sm:text-2xl'],['text-[15px]/relaxed','sm:text-sm'],['text-[22px]/[1.2]','sm:text-xl'],
  ['text-[15px]/5','sm:text-sm'],['text-base','sm:text-sm'],['text-[13px]','sm:text-xs'],['text-[11px]','sm:text-xs'],
  ['text-xs','sm:text-[11px]'],['text-xl','sm:text-lg'],['text-[15px]','sm:text-sm'],
  ['py-3','sm:py-2.5'],['py-3.5','sm:py-2.5'],['pr-14','sm:pr-10'],['py-2','sm:py-2.5'],
  ['-mr-1','sm:mr-0'],['px-1','sm:px-0'],['px-1.5','sm:px-0'],['-my-2','sm:my-0'],
  ['h-1.5','sm:h-1'],['mb-2','sm:mb-1.5'],['mb-6','sm:mb-8'],
  ['rounded-2xl','sm:rounded-xl'],['rounded-[28px]','sm:rounded-3xl'],
  ['flex-col','sm:flex-row'],['items-start','sm:items-center'],['gap-3','sm:gap-0'],
  ['mt-2','sm:mt-1.5'],['mt-2.5','sm:mt-2'],['mt-1.5','sm:mt-1'],
  ['h-5','sm:h-4'],['w-5','sm:w-4'],['h-11','sm:h-10'],['h-11','sm:h-8'],['w-11','sm:w-8'],
  ['h-14','sm:h-12'],['h-7','sm:h-6'],['w-full','sm:w-auto'],
  ['hover:scale-105','active:scale-95'],
  ['active:scale-[0.98]','motion-reduce:active:scale-100'],
  ['active:scale-95','motion-reduce:active:scale-100'],
  ['text-[15px]/relaxed','sm:text-sm/relaxed'],
  ['text-[13px]','sm:text-[11px]'],
];
let bad = 0;
for (const [a,b] of pairs) {
  const ia = pos(a), ib = pos(b);
  if (ia < 0 || ib < 0) { console.log('NOT FOUND', a, ia, '|', b, ib); bad++; continue; }
  if (!(ia < ib)) { console.log('ORDER FAIL:', a, ia, '>=', b, ib); bad++; }
}
console.log(bad === 0 ? 'ALL ORDER CHECKS PASS' : `${bad} FAILURES`);
