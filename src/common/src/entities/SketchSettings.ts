import { Path } from '@sacredjs/common/types/utils';
import { Dimensions } from '../types/Dimensions';

export type SketchSettingsBase = {
  name: string; // Sketch name
  nickname?: string; // Custom nickname for specific environment
  dimensions?: Dimensions;
};

export type SketchSettingsUpdate<
  TSettings extends SketchSettingsBase = SketchSettingsBase,
> = {
  id: string;
  settings: TSettings;
  isSketch: boolean;
  paneId?: number;
  change?: SketchSettingsChange<TSettings>;
};

export class SketchSettingsChange<
  TSettings extends SketchSettingsBase = SketchSettingsBase,
> {
  constructor(path: string, value: any) {
    this.root = path.split('.')[0] as any;
    this.path = path as any;
    this.value = value;
  }

  affected(...paths: Path<TSettings>[]) {
    return paths.some((path) => this.path.startsWith(path));
  }

  sameAs(change: SketchSettingsChange<TSettings>) {
    return this.path === change.path && this.value === change.value;
  }

  readonly root: keyof TSettings;
  readonly path: Path<TSettings>;
  readonly value: any;
}

export type SketchSettingsChangeCallback<TSettings extends SketchSettingsBase> =
  (change: SketchSettingsChange<TSettings>) => void;
