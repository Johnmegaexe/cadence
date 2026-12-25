import fs from 'node:fs';
import path from 'node:path';
const out = fs.readFileSync(path.join(process.cwd(), '.tw-check/out2.css'), 'utf8');
const names = ['pl-\\[max(1rem,env(safe-area-inset-left))\\]','pr-\\[max(1rem,env(safe-area-inset-right))\\]',
 'text-\\[26px\\]\\/\\[1.15\\]','text-\\[15px\\]\\/relaxed','text-\\[15px\\]\\/5','text-\\[22px\\]\\/\\[1.2\\]',
 'text-\\[15px\\]','text-\\[13px\\]','text-\\[11px\\]','sm\\:text-2xl','sm\\:text-xl','sm\\:text-xs','text-xs','text-base','sm\\:text-\\[11px\\]'];
for (const n of names) {
  const needle = '.' + n.replace(/\\/g,'\\');
  let i = -1, printed = 0;
  while ((i = out.indexOf(needle, i + 1)) !== -1 && printed < 2) {
    const prev = out[i-1];
    if (prev && /[\w-]/.test(prev)) continue;
    const end = out.indexOf('}', i);
    console.log(out.slice(i, end + 1).replace(/\s+/g, ' '));
    printed++;
  }
  if (!printed) console.log('!! not found: ' + n);
}
