import {
  Sketch,
  Sketches,
  SketchPreset,
  SketchPresets,
  SketchSettingsBase,
  SketchSettingsUpdate,
} from '@igrajs/base/types/index.js';

export type SettingsEvents<TSettings extends SketchSettingsBase = SketchSettingsBase> =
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

export type SettingsNamespaces = 'sketch' | 'remote';
export const SettingsNamespaces: SettingsNamespaces[] = ['sketch', 'remote'];
