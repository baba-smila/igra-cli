import { multipleForEach } from '@sacredjs/common/extensions';
import _ from 'lodash';

export function mergeDefaults<T extends object>(origin: T, ...objects: T[]): T {
  return mergeWithArraysToOrigin(origin, ...objects, _.cloneDeep(origin));
}

export function mergeToOrigin<T extends object>(origin: T, ...objects: T[]): T {
  return _.merge(origin, ...fillMissing<T>(objects));
}

export function merge<T extends object>(...objects: T[]): T {
  return _.merge({}, ...fillMissing<T>(objects));
}

function fillMissing<T extends object>(objects: T[]) {
  return objects.map((obj) => obj || {});
}

export function mergeWithArraysToOrigin<T extends object>(
  origin: T,
  ...objects: T[]
): T {
  return _mergeWithArrays(true, origin, ...objects);
}

export function mergeWithArrays<T extends object>(...objects: T[]): T {
  return _mergeWithArrays(false, ...objects);
}

export function _mergeWithArrays<T extends object>(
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
        return _mergeWithArrays(toOrigin, firstVal, secondVal);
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
      result.push(_mergeWithArrays(toOrigin, firstItem, secondItem));
    else result.push(toOrigin ? firstItem : secondItem);
  });

  return result;
}
