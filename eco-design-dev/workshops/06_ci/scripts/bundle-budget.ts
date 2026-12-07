export type Budget = { maxJsKb: number; maxCssKb: number; maxImagesKb: number; maxTotalKb: number; maxFiles: number };

export type BudgetResult = { ok: boolean; lines: string[] };

export function checkBundle(_distDir: string, _budget: Budget): BudgetResult {
  throw new Error('TODO workshop 06');
}
