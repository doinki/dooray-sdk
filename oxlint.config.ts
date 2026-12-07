import base from '@mado/oxlint';
import { defineConfig } from 'oxlint';

export default defineConfig({
  env: {
    builtin: true,
    node: true,
  },
  extends: [base],
  ignorePatterns: ['.agents', '.claude', 'docs/external/dooray-api*.md'],
  options: {
    typeAware: true,
  },
});
