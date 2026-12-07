import { chromium } from 'playwright-chromium';
import { readFile } from 'node:fs/promises';
import { checkBudget } from './budget.mjs';
import { measurePage } from './lib/page.mjs';

const args = process.argv.slice(2);
const readArg = (name) => {
  const index = args.indexOf(name);
  return index === -1 ? undefined : args[index + 1];
};
const urls = args.filter((arg, i) => !arg.startsWith('--') && !args[i - 1]?.startsWith('--'));
if (urls.length === 0) {
  console.error('Usage: node scripts/measure-url.mjs <url> [<url>…] [--top 5] [--budget budget.json]');
  process.exit(2);
}
const top = Number(readArg('--top') ?? 0);
const budgetFile = readArg('--budget');
const budget = budgetFile ? JSON.parse(await readFile(budgetFile, 'utf8')) : undefined;

const browser = await chromium.launch(process.env.PW_CHROME ? { executablePath: process.env.PW_CHROME } : {});
let allWithin = true;
for (const url of urls) {
  const result = await measurePage(browser, url);
  await result.page.close();

  console.log(`${url}\n`);
  console.log(`  EcoIndex     ${result.score} / 100   grade ${result.grade}`);
  console.log(`  DOM          ${result.dom} elements`);
  console.log(`  Requests     ${result.requests}`);
  console.log(`  Size         ${result.sizeKb} kB`);
  console.log(`  GHG          ${result.ghg} gCO2e per view`);
  console.log(`  Water        ${result.water} cl per view`);
  if (result.idleRequests.length > 0) {
    console.log(`\n  ! ${result.idleRequests.length} request(s) while the page was left alone: ${[...new Set(result.idleRequests.map((idle) => new URL(idle).pathname))].join(', ')}`);
  }
  if (result.errors.length > 0) console.log(`\n  ! JavaScript errors: ${result.errors.join(' | ')}`);
  if (top > 0) {
    console.log(`\n  The ${top} heaviest files`);
    for (const { url: file, bytes } of [...result.resources].sort((a, b) => b.bytes - a.bytes).slice(0, top)) {
      console.log(`    ${String(Math.round(bytes / 1024)).padStart(6)} kB  ${new URL(file).pathname}`);
    }
  }
  if (budget) {
    const { ok, lines } = checkBudget(result, budget);
    console.log(`\n  Budget ${budgetFile}`);
    for (const line of lines) console.log(`    ${line.ok ? 'OK' : 'KO'}  ${line.label}${line.ok ? '' : `  (${line.over})`}`);
    allWithin &&= ok;
  }
  console.log('');
}
await browser.close();
process.exit(allWithin ? 0 : 1);
