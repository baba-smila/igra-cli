import { AudioAnalyser } from '@sacredjs/audio-analysis';
import { BodyRecognition } from '@sacredjs/body-recognition';
import SketchManager, {
  CanvasSketchProps,
  CanvasSketchSettings,
} from 'canvas-sketch-types/canvas-sketch/lib/core/SketchManager';
import { IDisposable } from '@sacredjs/common/interfaces';
import { DrawingContext } from '@sacredjs/frontend/context';
import {
  ProjectionMapping,
  ProjectionMappingDisplay,
  ProjectionMappingOptions,
} from '@sacredjs/frontend/mapping';
import {
  SketchSettingsBase,
  SketchSettingsChange,
} from '@sacredjs/common/types';
import { SketchPane } from '@sacredjs/frontend/sketchpane';
import { PluginAPIs, Plugin, PluginAPI } from './plugins';
import { Video } from '@sacredjs/common/video';

type PropsBase = {
  canvas?: OffscreenCanvas;
};

export type SketchContext<
  TPlugins extends object = any,
  TSettings extends SketchSettings = any,
> = {
  sketchManager?: SketchManager<CanvasSketchSettings>;
  props?: Props<TPlugins>;
  pane?: SketchPane<TSettings>;
  pMapping?: ProjectionMapping;
  settings?: TSettings;
  resources?: SketchResources;
  plugin?: {
    instances?: Record<string, Plugin>;
    apis?: Record<string, PluginAPI>;
  };
};

export type Props<TPlugins extends object> = PropsBase &
  Omit<CSProps, 'context'> &
  PluginAPIs<TPlugins> & {
    context: DrawingContext;
    multiMapping?: (...displays: ProjectionMappingDisplay[]) => void;
  };

type SketchInit<TPlugins extends object, TSettings extends SketchSettings> = (
  props: Props<TPlugins>,
  change?: SketchSettingsChange<TSettings>,
) => Promise<void>;

type SketchPreload<TPlugins extends object> = (
  props: Props<TPlugins>,
) => Promise<void>;

export type SketchCallback<TPlugins extends object> = (
  props: Props<TPlugins>,
) => void;

export type SketchLifeObject<
  TPlugins extends object,
  TSettings extends SketchSettings,
> = {
  events?: SketchCallback<TPlugins>; // Event subscriptions
  preload?: SketchPreload<TPlugins>; // Preload assets
  init?: SketchInit<TPlugins, TSettings>; // Occures at the beginning and with any settings change
  render: SketchCallback<TPlugins>; // Main drawing function
  resize?: SketchCallback<TPlugins>; // What happens on resize
};

export type MainSketchInit<
  TPlugins extends object,
  TSettings extends SketchSettings,
> = (
  props: Props<TPlugins>,
  change?: SketchSettingsChange<TSettings>,
) => Promise<
  Omit<SketchLifeObject<TPlugins, TSettings>, 'init'> | SketchCallback<TPlugins>
>;

export type SketchLife<
  TPlugins extends object,
  TSettings extends SketchSettings,
> =
  // Full sketch life object
  | SketchLifeObject<TPlugins, TSettings>
  // Or the init function - which will return the rest of the life object (or just the render function)
  | MainSketchInit<TPlugins, TSettings>;

export type SketchResources = {
  video?: Video;
};

export type Systems = {
  audioAnalyser: AudioAnalyser;
  bodyRecognition: BodyRecognition;
};

export type SketchSettings = {
  canvas?: Partial<CanvasSketchSettings>;
  pMapping?: ProjectionMappingOptions;
} & SketchSettingsBase;

export const SketchSettings: SketchSettings = {
  name: null,
  nickname: '',
  pMapping: { ...ProjectionMappingOptions },
  canvas: {
    animate: true,
    context: '2d',
    fps: 30,
  },
};

export type CSProps = CanvasSketchProps<CanvasSketchSettings>;
