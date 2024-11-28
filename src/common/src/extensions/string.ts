declare global {
  interface String {
    in(...values: string[]): boolean;
    singularize(): string;
    escapeRegExp(): string;
    toWildcardRegExp(mode: 'start' | 'end' | 'any' | 'exact'): RegExp;
  }
}

String.prototype.in = function (this: string, ...values: string[]) {
  return values.includes(this);
};

String.prototype.singularize = function (this: string) {
  const endings = {
    ves: 'fe',
    ies: 'y',
    i: 'us',
    zes: 'ze',
    ses: 's',
    es: 'e',
    s: '',
  };

  return this.replace(
    new RegExp(`(${Object.keys(endings).join('|')})$`),
    (r) => endings[r],
  );
};

String.prototype.escapeRegExp = function (this: string) {
  return this.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

String.prototype.toWildcardRegExp = function (
  this: string,
  mode: 'start' | 'end' | 'any' | 'exact' = 'exact',
) {
  return new RegExp(
    (mode.in('end', 'any') && !this.startsWith('^') ? '.*' : '^') +
      this.replace(/[.+?{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') +
      (mode.in('start', 'any') ? '.*' : '$'),
  );
};

export {};
