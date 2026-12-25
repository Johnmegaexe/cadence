import fs from 'node:fs';
import path from 'node:path';
const out = fs.readFileSync(path.join(process.cwd(), '.tw-check/out.css'), 'utf8');

function esc(c) {
  // Tailwind escapes: . [ ] ( ) / % , : and leading -
  let s = '';
  for (const ch of c) {
    if ('.[]()/%,:'.includes(ch)) s += '\\' + ch;
    else s += ch;
  }
  return '.' + s;
}
function idx(c) {
  const sel = esc(c);
  const i = out.indexOf(sel);
  return i;
}
const pairs = [
  ['pt-safe','sm:pt-0'],['pb-safe','sm:pb-0'],['pt-safe','sm:pt-4'],['pr-safe','sm:pr-4'],
  ['pt-6','sm:pt-12'],['pb-8','sm:pb-12'],
  ['px-4','sm:p-6'],['pt-8','sm:p-6'],['pb-10','sm:p-6'],
  ['min-h-11','sm:min-h-0'],['p-5','sm:p-9'],
  ['text-[26px]/[1.15]','sm:text-2xl'],['text-[15px]/relaxed','sm:text-sm'],['text-[22px]/[1.2]','sm:text-xl'],
  ['text-[15px]/5','sm:text-sm'],['text-base','sm:text-sm'],['text-[13px]','sm:text-xs'],['text-[11px]','sm:text-xs'],
  ['text-xs','sm:text-[11px]'],['text-xl','sm:text-lg'],['text-[15px]','sm:text-sm'],
  ['py-3','sm:py-2.5'],['py-3.5','sm:py-2.5'],['pr-14','sm:pr-10'],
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
  ['py-2','sm:py-2.5'],
];
let bad = 0;
for (const [a,b] of pairs) {
  const ia = idx(a), ib = idx(b);
  if (ia < 0 || ib < 0) { console.log('NOT FOUND', a, ia, b, ib); bad++; continue; }
  if (!(ia < ib)) { console.log('ORDER FAIL:', a, '(', ia, ') should come before', b, '(', ib, ')'); bad++; }
}
console.log(bad === 0 ? 'ALL ORDER CHECKS PASS' : `${bad} FAILURES`);
