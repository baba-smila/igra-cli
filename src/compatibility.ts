import { satisfies } from 'semver';

export function supportsCore(version: string): boolean {
  return satisfies(version, '>=1.0.0-alpha.0 <2.0.0');
}
