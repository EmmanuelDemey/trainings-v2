import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const read = (path: string) => readFileSync(join(root, path), 'utf8');

const sources = () =>
  readdirSync(join(root, 'web/src'), { recursive: true, encoding: 'utf8' })
    .filter((file) => /\.(ts|vue)$/.test(file))
    .map((file) => ({ file, code: read(join('web/src', file)) }));

describe('JavaScript weight', () => {
  it('does not depend on moment', () => {
    expect(Object.keys(JSON.parse(read('package.json')).dependencies)).not.toContain('moment');
  });

  it('does not depend on lodash', () => {
    expect(Object.keys(JSON.parse(read('package.json')).dependencies)).not.toContain('lodash');
  });

  it('imports neither moment nor lodash in web/src', () => {
    const importing = sources()
      .filter(({ code }) => /(from\s+|import\s+)['"](moment|lodash)(\/[^'"]*)?['"]/.test(code))
      .map(({ file }) => file);

    expect(importing).toEqual([]);
  });
});

describe('Fonts', () => {
  it('loads no webfont from Google Fonts', () => {
    expect(read('web/index.html')).not.toContain('fonts.googleapis.com');
  });

  it('uses the system font stack', () => {
    expect(read('web/src/style.css')).toMatch(/font-family:\s*system-ui/);
  });
});
