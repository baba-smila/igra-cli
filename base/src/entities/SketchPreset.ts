import { SketchSettingsBase } from './SketchSettings.js';

export type SketchPreset<
  TSettings extends SketchSettingsBase = SketchSettingsBase,
> = {
  name: string; // Preset title
  sketch: string; // Sketch name
  settings: TSettings; // Settings
};

export type SketchPresets<TSettings extends SketchSettingsBase> = {
  [name: string]: SketchPreset<TSettings>;
};

export type AllSketchPresets<
  TSettings extends SketchSettingsBase = SketchSettingsBase,
> = {
  [sketch: string]: SketchPresets<TSettings>;
};
