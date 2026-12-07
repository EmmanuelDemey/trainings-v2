import creedengo from '@creedengo/eslint-plugin';
import tseslint from 'typescript-eslint';
import vueParser from 'vue-eslint-parser';

export default [
  { ignores: ['web/dist/**'] },
  {
    files: ['**/*.ts'],
    languageOptions: { parser: tseslint.parser },
  },
  {
    files: ['**/*.vue'],
    languageOptions: {
      parser: vueParser,
      parserOptions: { parser: tseslint.parser, extraFileExtensions: ['.vue'], sourceType: 'module' },
    },
  },
  creedengo.configs.recommended,
  {
    files: ['**/*.vue'],
    rules: { '@creedengo/no-empty-image-src-attribute': 'off' },
  },
];
