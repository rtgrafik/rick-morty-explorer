/**
 * Prettier Configuration
 *
 * Professional code formatting with import sorting.
 *
 * @see https://prettier.io/docs/en/configuration.html
 * @see https://github.com/trivago/prettier-plugin-sort-imports
 */

/** @type {import('prettier').Config} */
const config = {
  // Basic formatting
  semi: true,
  tabWidth: 2,
  useTabs: false,
  singleQuote: true,
  jsxSingleQuote: false,
  trailingComma: 'es5',
  printWidth: 100,

  // Object/array formatting
  bracketSpacing: true,
  bracketSameLine: false,
  arrowParens: 'always',

  // Whitespace
  endOfLine: 'lf',
  proseWrap: 'preserve',

  // HTML/JSX
  htmlWhitespaceSensitivity: 'css',
  singleAttributePerLine: false,

  // Import sorting
  plugins: ['@trivago/prettier-plugin-sort-imports'],
  importOrder: [
    // React/Next first
    '^react$',
    '^react-dom$',
    '^next(/.*)?$',

    // External libraries
    '<THIRD_PARTY_MODULES>',

    // Internal aliases
    '^@/components(/.*)?$',
    '^@/features(/.*)?$',
    '^@/hooks(/.*)?$',
    '^@/lib(/.*)?$',
    '^@/stores(/.*)?$',
    '^@/types(/.*)?$',
    '^@/utils(/.*)?$',

    // Relative imports
    '^[./]',
  ],
  importOrderSeparation: true,
  importOrderSortSpecifiers: true,
  importOrderCaseInsensitive: true,

  // Override for specific file types
  overrides: [
    {
      files: '*.json',
      options: {
        printWidth: 80,
      },
    },
    {
      files: '*.md',
      options: {
        proseWrap: 'always',
        printWidth: 80,
      },
    },
    {
      files: '*.yml',
      options: {
        tabWidth: 2,
      },
    },
  ],
};

export default config;
