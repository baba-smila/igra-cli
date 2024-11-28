import { SketchSettingsBase } from './SketchSettings';

export type SketchPreset<
  TSettings extends SketchSettingsBase = SketchSettingsBase,
> = {
  id: string; // Preset ID
  title: string; // Preset title
  sketch: string; // Sketch name
  settings: TSettings; // Settings
};

export type SketchPresets<TSettings extends SketchSettingsBase> = {
  [title: string]: SketchPreset<TSettings>;
};

export type AllSketchPresets<
  TSettings extends SketchSettingsBase = SketchSettingsBase,
> = {
  [sketchName: string]: SketchPresets<TSettings>;
};
