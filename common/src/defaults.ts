import _ from 'lodash';
import { mergeToOriginIncludingArrays } from '@sacredjs/common/merge';

// interface G<T extends any> {}

export function defaults<T extends object>(settings: T, ...defaults: T[]): T {
  return mergeToOriginIncludingArrays(settings, ...defaults, _.cloneDeep(settings));
}

export default function d<
  Type extends object,
  TDefault extends object,
  TValues extends Type,
>(typeDefault: TDefault, defaults?: Partial<TValues>): Type;
// export default function d<
//   Type extends object,
//   TDefault extends object,
//   TValues extends Type,
// >(defaultConst: TDefault, values: Partial<TValues>): Type;
export default function d(typeDefault: any, defaults: any) {
  const clone = _.cloneDeep(typeDefault);

  if (!defaults) return clone;

  return _.merge(clone, defaults) as any;
}
