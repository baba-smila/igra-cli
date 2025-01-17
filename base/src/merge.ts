import { multipleForEach } from '@igrajs/base/extensions/index.js';
import _ from 'lodash';

export function mergeToOrigin<T extends object>(origin: T, ...objects: T[]): T {
  return _.merge(origin, ...fillMissing<T>(objects));
}

export function merge<T extends object>(...objects: T[]): T {
  return _.merge({}, ...fillMissing<T>(objects));
}

function fillMissing<T extends object>(objects: T[]) {
  return objects.map((obj) => obj || {});
}

export function mergeToOriginIncludingArrays<T extends object>(
  origin: T,
  ...objects: T[]
): T {
  return _mergeIncludingArrays(true, origin, ...objects);
}

export function mergeIncludingArrays<T extends object>(...objects: T[]): T {
  return _mergeIncludingArrays(false, ...objects);
}

export function _mergeIncludingArrays<T extends object>(
  toOrigin: boolean,
  ...objects: T[]
): T {
  return _.mergeWith(
    toOrigin ? objects[0] : ({} as T),
    ...fillMissing(toOrigin ? objects.slice(1) : objects),
    (firstVal: any, secondVal: any) => {
      if (Array.isArray(firstVal) && Array.isArray(secondVal))
        return mergeArrays(toOrigin, firstVal, secondVal);
      else if (
        typeof firstVal == 'object' &&
        typeof secondVal == 'object' &&
        !firstVal?.__primitive &&
        !secondVal?.__primitive
      )
        return _mergeIncludingArrays(toOrigin, firstVal, secondVal);
      else return secondVal;
    },
  );
}

function mergeArrays(toOrigin: boolean, firstArr: any[], secondArr: any[]) {
  const result = [];

  multipleForEach(firstArr, secondArr, ([firstItem, secondItem]) => {
    if (Array.isArray(firstItem) && Array.isArray(secondItem))
      result.push(mergeArrays(toOrigin, firstItem, secondItem));
    else if (
      typeof firstItem == 'object' &&
      typeof secondItem == 'object' &&
      !firstItem?.__primitive &&
      !secondItem?.__primitive
    )
      result.push(_mergeIncludingArrays(toOrigin, firstItem, secondItem));
    else result.push(toOrigin ? firstItem : secondItem);
  });

  return result;
}
