// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', 'android/*', 'ios/*'],
    rules: {
      'import/no-unresolved': ['error', { ignore: ['\\.(png|jpg|jpeg|gif|webp|svg)$'] }],
      'react-hooks/set-state-in-effect': 'warn',
    },
  },
]);
