import { shuffleArray } from '@igrajs/common/extensions';

export function mapObject<
  T extends object,
  TKey extends string | number,
  TValue extends any,
>(
  obj: T,
  fn: (key: string | number, value: any) => [TKey, TValue],
): Record<TKey, TValue> {
  return Object.fromEntries(
    Object.entries(obj).map(([key, value]) => fn(key, value)),
  ) as Record<TKey, TValue>;
}

export function resolveFunctionObj(obj: any) {
  const resolved: any = {};

  for (let key in obj) {
    const val = obj[key];
    if (typeof val == 'object') resolved[key] = resolveFunctionObj(val);
    else if (typeof val == 'function') {
      try {
        resolved[key] = val();
      } catch (e) {
        resolved[key] = e;
      }
    } else resolved[key] = val;
  }

  return resolved;
}

export function filterObject<T extends object>(
  obj: T,
  predicate: (path: string, value: any) => boolean,
  parentPath = '',
): Partial<T> {
  const result: Partial<T> = {};

  for (const key in obj) {
    const value = obj[key];
    const path = `${parentPath}${key}`;

    if (!predicate(path, value)) continue;

    if (typeof value === 'object' && value !== null) {
      result[key] = filterObject(value, predicate, `${path}.`) as any;
    } else {
      result[key] = value;
    }
  }

  return result;
}

export function emptyObject(obj: object): void {
  Object.keys(obj).forEach((key) => delete obj[key]);
}

export function shuffleObject<T extends object>(obj: T): T {
  const newObj: T = {} as T;
  const keys = Object.keys(obj);
  const shuffled = shuffleArray(keys);

  keys.forEach((_, i) => (newObj[shuffled[i]] = obj[keys[i]]));

  return newObj;
}

export function contrastObject(
  obj: { [key: string | number]: number },
  times = 1,
): { [key: string]: number } {
  let result = { ...obj };

  while (times--) {
    result = Object.fromEntries(
      Object.entries(result).map(([key, value]) => {
        if (value < 0.5) {
          return [key, value * value]; // Decrease further
        } else {
          return [key, 1 - (1 - value) * (1 - value)]; // Amplify
        }
      }),
    );
  }

  return result;
}

export function keyEntries(obj: object): { [key: string]: string } {
  return Object.fromEntries(Object.entries(obj).map(([key]) => [key, key]));
}

export function keyObject(...keys: string[]): { [key: string]: string } {
  return Object.fromEntries(keys.map((key) => [key, key]));
}
