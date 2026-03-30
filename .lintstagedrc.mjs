/**
 * lint-staged Configuration
 *
 * Runs linters on git staged files before commit.
 *
 * @see https://github.com/lint-staged/lint-staged
 */

/** @type {import('lint-staged').Config} */
const config = {
  // TypeScript/JavaScript files
  '*.{js,mjs,cjs,ts,jsx,tsx}': [
    // ESLint with auto-fix
    'eslint --fix --max-warnings 0',
    // TypeScript type check (on entire project to ensure consistency)
    () => 'tsc --noEmit',
  ],

  // All supported files
  '*.{js,mjs,cjs,ts,jsx,tsx,json,css,md,yml,yaml}': [
    // Prettier formatting
    'prettier --write',
  ],

  // CSS files
  '*.css': ['prettier --write'],

  // Markdown files
  '*.md': ['prettier --write'],
};

export default config;
