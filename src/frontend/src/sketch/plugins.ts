import { Ctor, PaneBindings } from '@sacredjs/common/types';
import { SketchContext } from './types';
import { IDisposable } from '@sacredjs/common/interfaces';

// Sketch settings inferred object
export type PluginSettings<T extends object> = {
  [key in keyof T]?: InferPluginOptions<T[key]>;
};

export type PluginsOptions<T extends object> = {
  [key in keyof T]?: InferPluginOptionsFromCtor<T[key]>;
};

export interface Plugin<
  TAPI extends PluginAPI = any,
  TOptions extends PluginOptions = any,
> {
  createApi(options: TOptions, context?: SketchContext): Promise<TAPI>;
  readonly bindings?: PaneBindings;
}

export type PluginOptions = {
  enabled?: boolean;
};

export type InferPluginAPI<T> =
  T extends Ctor<Plugin<infer TAPI>> ? TAPI : never;
export type InferPluginOptions<T> =
  T extends Plugin<any, infer TOptions> ? TOptions : never;
export type InferPluginOptionsFromCtor<T> =
  T extends Ctor<Plugin<any, infer TOptions>> ? TOptions : never;

export type PluginAPI = IDisposable;
export type PluginAPIs<T extends object> = {
  [key in keyof T]?: InferPluginAPI<T[key]>;
};
