import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

type Step = { run?: string; uses?: string };
type Workflow = { on?: Record<string, unknown>; jobs?: Record<string, { steps?: Step[] }> };

const workflow = () => parse(readFileSync(join(process.cwd(), '.github/workflows/eco-budget.yml'), 'utf8')) as Workflow;

const commands = () =>
  Object.values(workflow().jobs ?? {})
    .flatMap((job) => job.steps ?? [])
    .map((step) => step.run ?? '');

const indexOf = (pattern: RegExp) => commands().findIndex((command) => pattern.test(command));

describe('The eco-budget GitHub Actions workflow', () => {
  it('runs on every pull request', () => {
    expect(Object.keys(workflow().on ?? {})).toContain('pull_request');
  });

  it('installs the exact dependencies of the lockfile', () => {
    expect(indexOf(/\bnpm ci\b/)).toBeGreaterThanOrEqual(0);
  });

  it('runs the linter', () => {
    expect(indexOf(/\bnpm run lint\b/)).toBeGreaterThanOrEqual(0);
  });

  it('runs the tests', () => {
    expect(indexOf(/\bnpm (run )?test\b/)).toBeGreaterThanOrEqual(0);
  });

  it('checks the bundle budget after the build', () => {
    const build = indexOf(/\bnpm run build\b/);

    expect(build).toBeGreaterThanOrEqual(0);
    expect(indexOf(/\bnpm run budget\b/)).toBeGreaterThan(build);
  });

  it('installs Chromium to measure the pages', () => {
    expect(indexOf(/playwright install .*chromium/)).toBeGreaterThanOrEqual(0);
  });

  it('measures the EcoIndex of the started app', () => {
    const start = indexOf(/\bnpm (run )?start\b/);

    expect(start).toBeGreaterThanOrEqual(0);
    expect(indexOf(/scripts\/ecoindex-check\.ts/)).toBeGreaterThan(start);
  });

  it('fails the job under a minimum EcoIndex score', () => {
    expect(commands().find((command) => command.includes('ecoindex-check'))).toMatch(/--min[ =]\d+/);
  });
});
