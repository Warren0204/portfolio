import { defineConfig, globalIgnores } from 'eslint/config';
import js from '@eslint/js';
import globals from 'globals';

const baseRules = {
  'no-unused-vars': 'error',
  eqeqeq: 'error',
  'prefer-const': 'error',
  'no-var': 'error',
};

export default defineConfig([
  globalIgnores(['js/vendor/*.min.js', 'node_modules/']),
  {
    files: ['js/**/*.js'],
    extends: [js.configs.recommended],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: globals.browser,
    },
    rules: {
      ...baseRules,
      'no-console': 'error',
    },
  },
  {
    files: ['eslint.config.mjs', 'tools/font-metrics.js', '.agents/**/*.mjs'],
    extends: [js.configs.recommended],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: globals.node,
    },
    rules: {
      ...baseRules,
      'no-console': 'off',
    },
  },
]);
