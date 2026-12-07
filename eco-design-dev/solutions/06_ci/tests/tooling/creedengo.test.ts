import { describe, expect, it } from 'vitest';
import { ESLint } from 'eslint';

const eslint = () => new ESLint({ cwd: process.cwd() });

const creedengoRules = (results: ESLint.LintResult[]) =>
  results.flatMap((result) =>
    result.messages
      .filter((message) => message.ruleId?.startsWith('@creedengo/'))
      .map((message) => `${result.filePath.replace(process.cwd(), '')}:${message.line} ${message.ruleId}`),
  );

describe('ESLint with the creedengo rules', () => {
  it('reports creedengo problems in TypeScript files', async () => {
    const results = await eslint().lintText("import * as _ from 'lodash-es';\nexport const size: number = _.size([]);\n", {
      filePath: 'web/src/example.ts',
    });

    expect(creedengoRules(results)).toEqual(['/web/src/example.ts:1 @creedengo/no-import-all-from-library']);
  });

  it('reports creedengo problems in the template of Vue components with a TypeScript script', async () => {
    const component = [
      '<script setup lang="ts">',
      'const label: string = "Trailhead";',
      '</script>',
      '<template>',
      '  <img src="/banner.png" :alt="label" />',
      '</template>',
      '',
    ].join('\n');

    const results = await eslint().lintText(component, { filePath: 'web/src/Example.vue' });

    expect(creedengoRules(results)).toEqual(['/web/src/Example.vue:5 @creedengo/prefer-lighter-formats-for-image-files']);
  });

  it('finds no creedengo problem in the server and the web app', async () => {
    const results = await eslint().lintFiles(['server', 'web/src']);

    expect(creedengoRules(results)).toEqual([]);
  });
});
