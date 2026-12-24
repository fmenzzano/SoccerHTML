import js from '@eslint/js';
import ts from 'typescript-eslint';
import hooks from 'eslint-plugin-react-hooks';

export default ts.config(
  { ignores: ['dist', 'node_modules', 'test-results', 'playwright-report', '.shots'] },
  js.configs.recommended,
  ...ts.configs.recommended,
  { files: ['src/ui/**/*.tsx'], plugins: { 'react-hooks': hooks }, rules: { 'react-hooks/rules-of-hooks': 'error', 'react-hooks/exhaustive-deps': 'error' } },
  {
    // core/ é regra pura: nada de DOM, cena, interface ou aleatoriedade sem seed.
    files: ['src/core/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: ['**/scene/**', '**/ui/**', '**/audio/**', '**/save/**', 'three', 'react'] }],
      'no-restricted-globals': ['error', 'window', 'document', 'navigator', 'performance'],
      'no-restricted-properties': ['error', { object: 'Math', property: 'random', message: 'Use o RNG com seed.' }],
    },
  },
);
