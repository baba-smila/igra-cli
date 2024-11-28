import { Ctor } from '@sacredjs/common/types';
import { SacredBase } from './SacredBase';
import { FlowerOfLife } from './flowerOfLife';
import { FruitOfLife } from './fruitOfLife';

const _sacredTypes: Record<string, Ctor> = {};
export function registerSacredType(ctor: Ctor) {
  _sacredTypes[ctor.name] = ctor;
}

export function getSacredType(name: string): Ctor<SacredBase> {
  const ctor = _sacredTypes[name];

  if (!ctor) throw new Error(`Sacred type '${name}' not found`);

  return ctor;
}

export type SacredTypes = 'FlowerOfLife' | 'FruitOfLife';
export const SacredTypes: SacredTypes[] = ['FlowerOfLife', 'FruitOfLife'];

registerSacredType(FlowerOfLife);
registerSacredType(FruitOfLife);
