import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const css = () => readFileSync(join(process.cwd(), 'web/src/style.css'), 'utf8');

function reducedMotionBlock() {
  const start = css().indexOf('@media (prefers-reduced-motion: reduce)');
  return start === -1 ? '' : css().slice(start, css().indexOf('\n}\n', start));
}

describe('Animations', () => {
  it('turns animations off when the user asks for reduced motion', () => {
    expect(reducedMotionBlock()).toMatch(/animation[^;]*:\s*none|animation-duration:\s*0/);
  });

  it('turns transitions off when the user asks for reduced motion', () => {
    expect(reducedMotionBlock()).toMatch(/transition[^;]*:\s*none|transition-duration:\s*0/);
  });
});
