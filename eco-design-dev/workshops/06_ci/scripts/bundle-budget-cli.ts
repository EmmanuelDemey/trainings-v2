import { readFileSync } from 'node:fs';
import { checkBundle } from './bundle-budget.ts';
import type { Budget } from './bundle-budget.ts';

const [distDir = 'web/dist', budgetFile = 'budget.json'] = process.argv.slice(2);
const budget = JSON.parse(readFileSync(budgetFile, 'utf8')) as Budget;
const { ok, lines } = checkBundle(distDir, budget);

console.log(lines.join('\n'));
if (!ok) {
  console.error(`\nBundle over budget (${budgetFile}).`);
  process.exitCode = 1;
}
