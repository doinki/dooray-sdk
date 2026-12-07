import { defineConfig } from 'oxfmt';

export default defineConfig({
  ignorePatterns: ['.agents', '.claude', 'docs/external/dooray-api*.md'],
  printWidth: 120,
  singleQuote: true,
});
