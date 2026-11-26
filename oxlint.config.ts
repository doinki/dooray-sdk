import eslint from '@mado/oxlint/eslint';
import imports from '@mado/oxlint/import';
import node from '@mado/oxlint/node';
import oxc from '@mado/oxlint/oxc';
import promise from '@mado/oxlint/promise';
import sort from '@mado/oxlint/sort';
import typescript from '@mado/oxlint/typescript';
import unicorn from '@mado/oxlint/unicorn';
import vitest from '@mado/oxlint/vitest';
import { defineConfig } from 'oxlint';

export default defineConfig({
  env: { builtin: true, node: true },
  extends: [eslint, imports, node, oxc, promise, sort, typescript, unicorn, vitest],
  ignorePatterns: ['.agents', '.claude', 'docs/external/dooray-api*.md'],
  options: { typeAware: true },
});
