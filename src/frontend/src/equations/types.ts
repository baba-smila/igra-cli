import { ReplaceStrings } from '@sacredjs/common/types/utils';
import { Vector } from '@sacredjs/common/class';

export type EquationString = string; // A simple string that represents an equation (eg. 'a + b')
export type Equation = (params: object, thisArg?: any) => EquationResult;
export type Equations<T extends object = any> = ReplaceStrings<T, Equation>;
export type EquationsResults<T extends object = any> = ReplaceStrings<
  T,
  EquationResult
>;
export const EmptyEquation: Equation = () => null;

export class EquationResult {
  constructor(public value: number | number[] = null) {}

  get x() {
    return (this.value as number[])?.[0] ?? (this.value as number);
  }

  get y() {
    return (this.value as number[])?.[1] ?? (this.value as number);
  }

  get z() {
    return (this.value as number[])?.[2] ?? undefined;
  }

  get number() {
    return this.x;
  }

  get vector() {
    return new Vector(this.x, this.y);
  }
}
