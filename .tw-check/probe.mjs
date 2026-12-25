import { compile } from '../node_modules/@tailwindcss/node/dist/index.mjs';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

const css = fs.readFileSync(path.join(ROOT, 'src/index.css'), 'utf8');

const candidates = [
  // AuthLayout
  'pt-safe','pb-safe','pr-safe','sm:pt-0','sm:pb-0','sm:pt-4','sm:pr-4',
  'h-64','w-64','sm:h-96','sm:w-96','h-11','w-11','sm:h-10','sm:w-10',
  'h-5','w-5','sm:h-4','sm:w-4','active:scale-95','motion-reduce:active:scale-100',
  'pl-[max(1rem,env(safe-area-inset-left))]','pr-[max(1rem,env(safe-area-inset-right))]',
  'pt-6','pb-8','sm:pl-8','sm:pr-8','sm:pt-12','sm:pb-12',
  'my-auto','max-w-[420px]','mb-6','sm:mb-8','lg:hidden','rounded-[28px]','p-5','sm:rounded-3xl','sm:p-9',
  'text-[26px]/[1.15]','sm:text-2xl','text-[15px]/relaxed','sm:text-sm','mt-2','sm:mt-1.5',
  'kb-pad','active:scale-[0.97]','text-[15px]',
  // pages
  'break-anywhere','min-w-0','mb-2','text-[13px]','sm:mb-1.5','sm:text-xs',
  'py-3','text-base','sm:py-2.5','pr-14','sm:pr-10','min-h-11','sm:min-h-0',
  'rounded-2xl','py-3.5','text-[15px]/5','sm:rounded-xl','active:scale-[0.98]',
  'sm:h-8','sm:w-8','sm:rounded-lg','right-1.5','-mr-1','sm:mr-0','px-1','sm:px-0',
  'gap-3','sm:gap-0','-my-2','sm:my-0','h-1.5','sm:h-1','mt-2.5','sm:mt-2','mt-1.5','sm:mt-1','sm:text-[11px]',
  'h-14','w-14','sm:h-12','sm:w-12','h-7','w-7','sm:h-6','sm:w-6','text-xl','sm:text-lg','sm:w-auto',
  'px-1.5','sm:py-2','text-[11px]','sm:text-xs','px-4','pb-10','pt-8','sm:p-6','text-[22px]/[1.2]','sm:text-xl',
  'sm:flex-row','sm:items-center','sm:justify-between','sm:gap-0','flex-col','items-start','gap-3','shrink-0',
];

const compiler = await compile(css, {
  base: ROOT,
  onDependency: () => {},
});
const out = compiler.build(candidates);

const missing = [];
for (const c of candidates) {
  // crude presence check: escaped class selector
  const esc = c
    .replace(/[\\.]/g, '\\$&')
    .replace(/[\[\]():,%/]/g, (m) => '\\' + m)
    .replace(/\\\\/g, '\\');
  if (!out.includes(esc)) missing.push(c);
}
fs.writeFileSync(path.join(ROOT, '.tw-check/out.css'), out);
console.log('TOTAL BYTES', out.length);
console.log('MISSING (needs manual check):', JSON.stringify(missing, null, 1));
