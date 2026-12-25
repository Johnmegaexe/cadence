import fs from 'node:fs';
import path from 'node:path';
const out = fs.readFileSync(path.join(process.cwd(), '.tw-check/out2.css'), 'utf8');
function escSel(c){let s='';for(const ch of c)s+='.[]()/%,:'.includes(ch)?'\\'+ch:ch;return '.'+s;}
const names = ['pl-[max(1rem,env(safe-area-inset-left))]','pr-[max(1rem,env(safe-area-inset-right))]',
 'text-[26px]/[1.15]','text-[22px]/[1.2]','sm:text-sm','sm:text-lg','pt-safe','sm:pt-0','sm:p-6','pb-safe','kb-pad'];
for (const n of names) {
  const needle = escSel(n);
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
