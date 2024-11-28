import {
  Sketch,
  Sketches,
  SketchPreset,
  SketchPresets,
  SketchSettingsBase,
  SketchSettingsUpdate,
} from '@sacredjs/common/types';

export type Events<TSettings extends SketchSettingsBase = SketchSettingsBase> =
  {
    sketch: Sketch<TSettings>;
    sketches: Sketches<TSettings>;
    remote: boolean | Sketch<TSettings>;
    fps: number;
    execute: string;
    update: SketchSettingsUpdate<TSettings>;
    presets: SketchPresets<TSettings>;
    savePreset: SketchPreset<TSettings>;
    deletePreset: string;
  };

export type Namespaces = 'sketch' | 'remote';
export const Namespaces: Namespaces[] = ['sketch', 'remote'];
