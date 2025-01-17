import { BindingParams } from '@tweakpane/core';
import { SketchSettingsBase } from './SketchSettings.js';
import { Path, PathType } from '../types/utils.js';

export type PaneOptionsBase = {
  expanded?: boolean;
  buttons?: PaneButtons;
};

export const PaneOptionsBase: PaneOptionsBase = {
  expanded: false,
};

export type SketchPaneOptions<TSettings extends SketchSettingsBase = any> =
  PaneOptionsBase & {
    hidden?: boolean;
    ignore?: Path<TSettings>[];
    bindings?: PaneBindings<TSettings> | PaneBindings<TSettings>[];
    subPanes?: { [id: string]: SubPaneOptions<TSettings> };
  };

export const SketchPaneOptions: SketchPaneOptions = {
  ...PaneOptionsBase,
};

export type SubPaneOptions<TSettings extends SketchSettingsBase = any> =
  PaneOptionsBase & {
    include?: Path<TSettings>[]; // Include these paths from the main pane
  };

export const SubPaneOptions: SubPaneOptions = {
  ...PaneOptionsBase,
};

export type PaneButtonCallback = () => any;
export type PaneButtonsRow = { [title: string]: PaneButtonCallback };
export type PaneButtons = PaneButtonsRow[];

export type PaneBindingParams = BindingParams & { inherit?: boolean };
export type PaneBindings<T extends object = any> = {
  [path in Path<T>]?: PathType<T, path> extends object
    ? PaneObjectBindings<PathType<T, path>>
    : PaneBindingParams;
};
export type PaneObjectBindings<T extends object = any> =
  | PaneBindingParams
  | (PaneBindingParams & PaneBindings<T>);
// | PaneBindingParams
// | ReplaceValuesWithArrays<T, PaneBindingParams>;
