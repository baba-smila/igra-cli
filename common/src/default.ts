import _ from 'lodash';

// interface G<T extends any> {}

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
