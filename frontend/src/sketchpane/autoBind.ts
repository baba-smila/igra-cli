import { Pane } from 'tweakpane';
import { globalBindings } from './globalBindings';
import { BindingApi, ContainerApi, MonitorBindingValue } from '@tweakpane/core';
import '@sacredjs/common/extensions';
import { SketchSettings } from '@sacredjs/frontend/sketch';
import {
  SketchSettingsChange,
  SketchSettingsChangeCallback,
} from '@sacredjs/common/types';
import { globalIgnore } from './globalIgnore';
import jQuery from 'jquery';
import {
  PaneBindingParams,
  PaneBindings,
  SketchPaneOptions,
} from '@sacredjs/common/types';
import { PaneBindingMap } from './types';
import { filterObject } from '@sacredjs/common/object';
import '@sacredjs/common/extensions';
import { matchFromArray } from '@sacredjs/common/regex';
import { equationTextArea } from '@sacredjs/frontend/dom';
// import '@sacredjs/frontend/jquery/highlight-within-textarea';

export function autoBind<TSettings extends SketchSettings>(
  pane: Pane,
  settings: TSettings,
  options: SketchPaneOptions<TSettings>,
  onChange: SketchSettingsChangeCallback<TSettings>,
  exclude?: string[],
  subPane?: string,
): PaneBindingMap {
  const include = options.subPanes?.[subPane]?.include;
  const ignore = [...globalIgnore, ...(options.ignore || [])];

  const bindings = {
    ...globalBindings,
    ...options.bindings,
  };

  if (options.pluginBindings) {
    for (const pluginBindings of options.pluginBindings) {
      Object.assign(bindings, pluginBindings);
    }
  }

  const _onChange = (path: string, value: unknown) => {
    onChange(new SketchSettingsChange(path, value));
  };

  let { firstObject, filtered, parentPath, inheritBindingParams } =
    getFirstVars();

  return createObjectBindings(
    firstObject,
    filtered,
    pane,
    bindings,
    true,
    parentPath,
    inheritBindingParams,
  );

  function getFirstVars() {
    let parentPath = '';
    let filtered = filterObject(settings, (path) => filterPath(path));
    let primitives: [string, any][];
    let objects: [string, any][];
    let firstObject = settings;
    let parentBindingParams: PaneBindingParams;

    do {
      const entries = Object.entries(filtered);
      primitives = entries.filter(([_, val]) => isPrimitive(val));
      objects = entries.filter(([_, val]) => !isPrimitive(val));
      if (primitives.length == 0 && objects.length == 1) {
        const key = objects[0][0];
        firstObject = firstObject[key] as any;
        filtered = filtered[key] as any;
        const bindingParams = getBindingParams(bindings, parentPath + key);
        parentPath += key + '.';
        parentBindingParams = getInheritBindingParams(
          bindingParams,
          parentBindingParams,
        );
      }
    } while (primitives.length == 0 && objects.length == 1);

    return {
      firstObject,
      filtered,
      parentPath,
      inheritBindingParams: parentBindingParams,
    };
  }

  function filterPath(path: string) {
    if (
      include &&
      !include.some((p) => p.startsWith(path) || path.startsWith(p))
    )
      return false;
    if (ignore?.some((p) => path.endsWith(p))) return false;
    if (exclude?.includes(path)) return false;

    return true;
  }

  function createPaneTabs(pane: Pane, objects: any[]) {
    return pane.addTab({
      pages: objects.map(([key]) => ({
        title: key,
      })),
    });
  }

  function createObjectBindings(
    obj: any,
    filter: any,
    parent: ContainerApi,
    bindingConfig: PaneBindings,
    root = false,
    parentPath: string = '',
    parentBindingParams?: PaneBindingParams,
  ): PaneBindingMap {
    let bindings: { [path: string]: BindingApi } = {};

    const filtered = Object.entries(obj).filter(
      ([key]) => filter[key] !== undefined,
    );

    // Add primitive bindings
    const primitives = filtered.filter(([, value]) => isPrimitive(value));
    // const parentType = obj.constructor.name;

    for (const [key, value] of primitives) {
      const path = `${parentPath}${key}`;

      let bindingParams = getBindingParams(bindingConfig, path);

      if (parentBindingParams)
        bindingParams = {
          ...parentBindingParams,
          ...(bindingParams || {}),
        } as PaneBindingParams;

      bindings[parentPath + key] = addPrimitiveBinding(
        obj,
        key,
        value,
        path,
        parent,
        bindingParams,
      );
    }

    // TABS
    const objects = filtered.filter(([, value]) => !isPrimitive(value)) as [
      string,
      object,
    ][];

    // If root - use tabs if there are multiple root objects
    if (root && objects.length > 1) {
      let tabs = createPaneTabs(pane, objects);

      for (const [key, obj] of objects) {
        const path = `${parentPath}${key}`;

        const bindingParams = getBindingParams(bindingConfig, path);
        const inheritBindingParams = getInheritBindingParams(
          bindingParams,
          parentBindingParams,
        );

        const tab = tabs.pages.find((page) => page.title == key);
        const added = createObjectBindings(
          obj,
          filter[key],
          tab,
          bindingConfig,
          false,
          path + '.',
          inheritBindingParams,
        );

        // Remove tab if no bindings were added
        if (!added) tabs.pages.splice(tabs.pages.indexOf(tab), 1);
        // Add bindings to the bindings object otherwise
        else Object.assign(bindings, added);
      }
    }
    // Otherwise, recursively add folders
    else {
      // Add object bindings recursively
      for (const [key, obj] of objects) {
        const path = `${parentPath}${key}`;

        const bindingParams = getBindingParams(bindingConfig, path);
        const inheritBindingParams = getInheritBindingParams(
          bindingParams,
          parentBindingParams,
        );

        let title = key;
        const numKey = parseInt(key);
        if (!isNaN(numKey)) title = numKey.stringify();

        const folder = parent.addFolder({ title, expanded: false });
        const added = createObjectBindings(
          obj,
          filter[key],
          folder,
          bindingConfig,
          false,
          path + '.',
          inheritBindingParams,
        );

        // Remove folder if no bindings were added
        if (!added) parent.remove(folder);
        // Add bindings to the bindings object otherwise
        else {
          Object.assign(bindings, added);

          parent.addBlade({
            view: 'separator',
          });
        }
      }
    }

    return Object.entries(bindings).length ? bindings : null;
  }

  function getInheritBindingParams(
    bindingParams: PaneBindingParams,
    inheritBindingParams: PaneBindingParams,
  ) {
    return {
      ...(inheritBindingParams || {}),
      ...(bindingParams?.inherit ? bindingParams : {}),
    } as PaneBindingParams;
  }

  function getBindingParams(
    bindingConfig: PaneBindings,
    propPath: string,
    // parentType?: string,
  ): PaneBindingParams {
    const match = matchFromArray(propPath, 'end');
    let specific = bindingConfig
      ? Object.entries(bindingConfig).find(match)
      : null;

    let global = Object.entries(globalBindings).find(match);

    if (!specific && !global) {
      // if (parentType) {
      //   const split = propPath.split('.');
      //   split[split.length - 2] = `<${parentType}>`;

      //   return getBindingParams(bindingConfig, propPath);
      // }

      return {};
    }

    return {
      ...(global?.[1] || {}),
      ...(specific?.[1] || {}),
    } as PaneBindingParams;
  }

  function addPrimitiveBinding(
    obj: any,
    key: string,
    value: any,
    path: string,
    parent: ContainerApi,
    bindingParams: PaneBindingParams,
  ) {
    const textarea = bindingParams?.textarea;

    if (textarea)
      bindingParams = {
        rows: 3,
        ...bindingParams,
        multiline: true,
        readonly: true,
      };

    let binding: BindingApi;
    if (value == null) obj[key] = ''; // Default to string if null
    switch (typeof value) {
      case 'number':
        if (value.isFloat()) {
          const magnitude = Math.floor(Math.log10(Math.abs(value)));
          const step = Math.pow(10, magnitude - 2);
          const max = Math.pow(10, magnitude + 1);

          binding = parent.addBinding(obj, key, {
            min: 0,
            max,
            step,
            ...bindingParams,
          });
        } else {
          binding = parent.addBinding(obj, key, {
            min: 0,
            max: 100,
            step: 1,
            ...bindingParams,
          });
        }
        break;
      default:
        binding = parent.addBinding(obj, key, bindingParams);
        break;
    }

    if (textarea) initTextarea(binding, obj, key, path);

    binding.on('change', (ev) => {
      _onChange(path, ev.value);
    });

    if (value == null) obj[key] = null;

    return binding;
  }

  function initTextarea(
    binding: BindingApi,
    obj: any,
    key: string,
    path: string,
  ) {
    (
      binding.controller.valueController.value as MonitorBindingValue<any>
    ).ticker.disabled = true;
    const textarea = jQuery(binding.element).find('textarea');

    textarea.removeAttr('readonly').on('change', (ev) => {
      obj[key] = ev.target.value;
      _onChange(path, ev.target.value);
    });

    equationTextArea(textarea[0]);
  }
}
function isPrimitive(value: any): boolean {
  return (
    typeof value != 'function' &&
    (typeof value !== 'object' || value == null || value?.__primitive)
  );
}
