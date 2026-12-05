const INTEGER_LITERAL = /^-?\d+$/;

// Dooray sends some IDs as unquoted 19-digit integers, which `JSON.parse` would round; keep them as strings.
export function parseJson(text: string): unknown {
  // `context.source` is the number's original text. TypeScript's lib types do not declare it yet, and on runtimes
  // without it, the number stays rounded.
  return JSON.parse(text, (_key, value: unknown, context?: { source: string }) =>
    typeof value === 'number' && !Number.isSafeInteger(value) && context && INTEGER_LITERAL.test(context.source)
      ? context.source
      : value,
  );
}
