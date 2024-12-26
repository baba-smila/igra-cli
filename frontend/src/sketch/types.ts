import SketchManager, {
  CanvasSketchProps,
  CanvasSketchSettings,
} from 'canvas-sketch-types/canvas-sketch/lib/core/SketchManager';
import { DrawingContext } from '@sacredjs/frontend/dContext';
import {
  ProjectionMapping,
  ProjectionMappingDisplay,
  ProjectionMappingOptions,
} from '@sacredjs/frontend/mapping';
import {
  PaneBindings,
  SketchPaneOptions,
  SketchSettingsBase,
  SketchSettingsChange,
} from '@sacredjs/common/types';
import { SketchPane } from '@sacredjs/frontend/sketchpane';
import { PluginAPIs, Plugin, PluginAPI } from './plugins';
import { Video } from '@sacredjs/common/resources';
import p5 from 'p5';
import d from '@sacredjs/common/defaults';
// import { VideoResourceOptions } from 'resources/video/types';
// import { AudioResourceOptions } from 'resources/audio/types';

export type SketchContext<
  TSettings extends SketchSettings = any,
  TPlugins extends object = any,
> = {
  dContext?: DrawingContext;
  sketchManager?: SketchManager<CanvasSketchSettings>;
  props?: Props<TSettings, TPlugins>;
  pane?: SketchPane<TSettings>;
  pMapping?: ProjectionMapping;
  settings?: TSettings;
  resources?: SketchResources;
  plugin?: {
    instances?: Record<string, Plugin>;
    apis?: Record<string, PluginAPI>;
  };
};

export type Props<
  TSettings extends SketchSettings,
  TPlugins extends object,
> = Omit<CSProps, 'settings'> &
  PluginAPIs<TPlugins> & {
    settings: TSettings;
    dContext: DrawingContext;
    d2: CanvasRenderingContext2D;
    gl: WebGLRenderingContext;
    p: p5;
    multiMapping?: (...displays: ProjectionMappingDisplay[]) => void;
  };

type SketchInit<
  TSettings extends SketchSettings,
  TPlugins extends object,
  TReturn = any,
> = (
  props: Props<TSettings, TPlugins>,
  change: SketchSettingsChange<TSettings>,
) => TReturn | Promise<TReturn>;

type SketchPreload<
  TSettings extends SketchSettings,
  TPlugins extends object,
> = (props?: Props<TSettings, TPlugins>) => void | Promise<void>;

export type SketchResize<
  TSettings extends SketchSettings,
  TPlugins extends object,
> = (props?: Props<TSettings, TPlugins>) => void;

export type SketchRender<
  TSettings extends SketchSettings,
  TPlugins extends object,
  TAsync = false,
> = (
  props?: Props<TSettings, TPlugins>,
) => TAsync extends true ? Promise<void> : Promise<void> | void;

export type SketchEvents<
  TSettings extends SketchSettings,
  TPlugins extends object,
> = (props?: Props<TSettings, TPlugins>) => void;

export type SketchLifeObject<
  TSettings extends SketchSettings,
  TPlugins extends object,
> = {
  events?: SketchEvents<TSettings, TPlugins>; // Event subscriptions
  preload?: SketchPreload<TSettings, TPlugins>; // Preload assets
  init?: SketchInit<TSettings, TPlugins>; // Occures at the beginning and with any settings change
  render: SketchRender<TSettings, TPlugins>; // Main drawing function
  resize?: SketchResize<TSettings, TPlugins>; // What happens on resize
  doubleBuffer?: boolean; // If to use double buffering
};

export const SketchLifeObject: SketchLifeObject<any, any> = {
  render: null,
  doubleBuffer: false,
};

export type MainSketchInit<
  TSettings extends SketchSettings,
  TPlugins extends object = any,
> = SketchInit<
  TSettings,
  TPlugins,
  SketchLifeObject<TSettings, TPlugins> | SketchRender<TSettings, TPlugins>
>;

export type SketchLife<
  TSettings extends SketchSettings,
  TPlugins extends object = any,
> =
  // Full sketch life object
  | SketchLifeObject<TSettings, TPlugins>
  // Or the init function - which will return the rest of the life object (or just the render function)
  | MainSketchInit<TSettings, TPlugins>;

// export type ResourcesSettings = {
//   video?: VideoResourceOptions | VideoResourceOptions[];
//   audio?: AudioResourceOptions | AudioResourceOptions[];
// };

export type SketchResources = {
  video?: Video[];
  audio?: MediaStream[];
};

export type SketchSettings = SketchSettingsBase & {
  canvas?: SketchCanvasSettings;
  resources?: SketchResources;
  pMapping?: ProjectionMappingOptions;
};

export type SketchCanvasSettings = {
  dimensions: {
    units: 'px' | 'in' | 'cm' | 'mm';
    orientation: 'landscape' | 'portrait';
    width: number;
    height: number;
    pixelsPerInch: number;
    pixelRatio: number;
    scaleContext: boolean;
    scaleToView: boolean;
    scaleToFit: boolean;
    styleCanvas: boolean;
    bleed: number;
  };
  animation: {
    animate: boolean;
    fps: number;
    playing: boolean;
    loop: boolean;
    duration: number;
    totalFrames: number;
    playbackRate: 'throttle' | 'fixed' | 'synchronized';
    timeScale: number;
    frame: number;
    time: number;
  };
  export: {
    file: string;
    suffix: string;
    prefix: string;
    encoding: string;
    encodingQuality: number;
  };
  render: {
    context: '2d' | 'webgl';
    flush: boolean;
  };
};

export const SketchCanvasSettings: SketchCanvasSettings = {
  // Dimensions related
  dimensions: {
    units: 'px',
    orientation: 'landscape',
    width: 0,
    height: 0,
    pixelsPerInch: 72,
    bleed: 0,
    pixelRatio: window.devicePixelRatio,
    scaleContext: true,
    scaleToView: false,
    scaleToFit: true,
    styleCanvas: true,
  },
  // Animation related
  animation: {
    animate: true,
    fps: 30,
    playing: true,
    loop: true,
    duration: 0,
    totalFrames: 0,
    playbackRate: 'fixed',
    timeScale: 1,
    frame: 0,
    time: 0,
  },
  // Render related
  render: {
    context: '2d',
    flush: true,
  },
  // Export related
  export: {
    file: '',
    suffix: '',
    prefix: '',
    encoding: 'image/png',
    encodingQuality: 0.95,
  },
};

export const SketchSettings: SketchSettings = {
  name: null,
  nickname: '',
  pMapping: d(ProjectionMappingOptions),
  canvas: d(SketchCanvasSettings),
};

export type CSProps = CanvasSketchProps<CanvasSketchSettings>;

export type SketchOptions<
  TSettings extends SketchSettings,
  TPlugins extends object,
> = {
  plugins?: TPlugins;
  bindings?: PaneBindings<TSettings>;
  pane?: SketchPaneOptions<TSettings>;
};
