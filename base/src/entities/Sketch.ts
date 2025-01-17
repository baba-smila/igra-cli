import { SketchSettingsBase } from './SketchSettings.js';
import { SketchPaneOptions } from './SketchPaneOptions.js';

export type Sketches<
  TSettings extends SketchSettingsBase = SketchSettingsBase,
> = {
  [key: string]: Sketch<TSettings>;
};

export type Sketch<TSettings extends SketchSettingsBase = SketchSettingsBase> =
  SketchSettingsBase & {
    id: string;
    name: string; // Sketch name
    nickname?: string;
    instance?: number;
    settings: TSettings;
    options: SketchPaneOptions<TSettings>;
  };
