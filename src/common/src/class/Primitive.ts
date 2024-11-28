import { PropsCtor } from '@sacredjs/common/types';

const _primitiveTypes: Record<string, PropsCtor<Primitive>> = {};

export abstract class Primitive {
  constructor() {
    this.__primitive = this.constructor.name;
  }

  __primitive: string;
}

export function registerPrimitiveType(ctor: PropsCtor<Primitive>) {
  _primitiveTypes[ctor.name] = ctor;
}

export function constructPrimitiveType<T extends object>(
  data: Primitive,
  props: Partial<T>,
): T {
  const ctor = _primitiveTypes[data.__primitive];

  if (!ctor) throw new Error(`Primitive type '${data.__primitive}' not found`);

  return new ctor(props) as T;
}
