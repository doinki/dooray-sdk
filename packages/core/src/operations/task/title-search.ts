import { DoorayError } from '../../errors/surface';

// The task list endpoints, per project and across projects, answer 500 to a title search that contains `[` or `]`.
export function assertSearchWithoutBrackets(search: string | undefined): void {
  if (search !== undefined && /[[\]]/.test(search)) {
    throw new DoorayError({
      code: 'validation',
      hint: 'Remove the square brackets and search for the words inside them.',
      message: '`search` cannot contain `[` or `]`.',
    });
  }
}
