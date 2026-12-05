import { satisfies } from 'semver';

export function supportsCore(version: string): boolean {
  return satisfies(version, '>=1.3.7 <2.0.0');
}
