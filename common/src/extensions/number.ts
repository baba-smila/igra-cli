declare global {
  interface Number {
    in(...values: number[]): boolean;
    isFloat(): boolean;
    isRound(): boolean;
    isEven(): boolean;
    isOdd(): boolean;
    twoDecimals(): number;
    threeDecimals(): number;
    stringify(): string;
    increase(): number;
    decrease(): number;
    percentageOf(value: number): number;
    fromPercentage(value: number): number;
  }
}

Number.prototype.in = function (this: number, ...values: number[]): boolean {
  return values.includes(this);
};

Number.prototype.percentageOf = function (this: number, value: number): number {
  return (this / value) * 100;
};

Number.prototype.fromPercentage = function (
  this: number,
  value: number,
): number {
  return (this / 100) * value;
};

function getBase(abs: number): number {
  if (abs === 0 || abs === 1) return 1;

  if (abs.isFloat()) {
    const length = abs.toString().split('.')[1].length - 1;
    return parseFloat(`0.${'0'.repeat(Math.min(3, length))}1`);
  } else {
    const length = abs.toString().length - 1;
    const base = parseInt(`1${'0'.repeat(Math.min(3, length))}`);

    if (abs % base > 0) return getBase(abs % base);

    return base;
  }
}

Number.prototype.increase = function (this: number): number {
  const abs = Math.abs(this);
  let base = getBase(abs);

  return this + base;
};

Number.prototype.decrease = function (this: number): number {
  const abs = Math.abs(this);
  let base = getBase(abs);

  if (base > 1 && abs == base) base = base / 10;

  return this - base;
};

Number.prototype.isFloat = function (this: number): boolean {
  return Number(this) === this && this % 1 !== 0;
};

Number.prototype.isRound = function (this: number): boolean {
  return this % 1 === 0;
};

Number.prototype.isEven = function (this: number): boolean {
  return this % 2 === 0;
};

Number.prototype.isOdd = function (this: number): boolean {
  return this % 2 !== 0;
};

Number.prototype.twoDecimals = function (this: number): number {
  return Math.round(this * 100) / 100;
};

Number.prototype.threeDecimals = function (this: number): number {
  return Math.round(this * 1000) / 1000;
};

Number.prototype.stringify = function (this: number): string {
  if (special[this]) return special[this];
  if (this % 10 === 0) return deca[Math.floor(this / 10) - 2] + 'ieth';
  return deca[Math.floor(this / 10) - 2] + 'y-' + special[this % 10];
};

var special: { [key: number]: string } = {
  0: 'zeroth',
  1: 'first',
  2: 'second',
  3: 'third',
  4: 'fourth',
  5: 'fifth',
  6: 'sixth',
  7: 'seventh',
  8: 'eighth',
  9: 'ninth',
  10: 'tenth',
  11: 'eleventh',
  12: 'twelfth',
  13: 'thirteenth',
  14: 'fourteenth',
  15: 'fifteenth',
  16: 'sixteenth',
  17: 'seventeenth',
  18: 'eighteenth',
  19: 'nineteenth',
  40: 'fortieth',
};
var deca = [
  'twent',
  'thirt',
  'fort',
  'fift',
  'sixt',
  'sevent',
  'eight',
  'ninet',
];

function stringifyNumber(n) {}

export {};
