export class RefError extends Error {
  public readonly hint?: string;
  public readonly ref?: string;

  public constructor(ref?: string, hint?: string) {
    super(`Cannot parse ref: \`${ref}\`.`);
    this.name = 'RefError';
    this.hint = hint;
    this.ref = ref;
  }
}
