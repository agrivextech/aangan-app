const expo = require('eslint-config-expo/flat');

module.exports = [
  { ignores: ['node_modules/**', 'dist/**', 'android/**', '.expo/**', 'src/lib/api/schema.d.ts'] },
  ...expo,
  {
    files: ['src/**/*.ts', 'src/**/*.tsx'],
    rules: {
      'no-console': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      'max-lines': ['error', { max: 300, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': ['error', { max: 40, skipBlankLines: true, skipComments: true }],
      'max-params': ['error', 3],
      'max-depth': ['error', 3],
    },
  },
];
