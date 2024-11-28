import p5 from 'p5';
import $ from 'jquery';
import canvasSketch from 'canvas-sketch';
import {
  MainSketchInit,
  SketchContext,
  SketchLife,
  SketchSettings,
} from './types';
import { mergeDefaults, mergeToOrigin } from '@sacredjs/common/merge';
import { CSProps, Props, SketchLifeObject } from './types';
import {
  Ctor,
  PaneBindings,
  SketchPaneOptions,
  SketchSettingsChange,
} from '@sacredjs/common/types';
import { DrawingContext } from '@sacredjs/frontend/context';
import { ProjectionMapping } from '@sacredjs/frontend/mapping';
import { hideMessageBar, showMessageBar } from '@sacredjs/frontend/messagebar';
import { SketchPane } from '@sacredjs/frontend/sketchpane';
import { createContextMenu } from './contextMenu';
import { Plugin, PluginOptions, PluginsOptions } from './plugins';
import VanillaContextMenu from 'vanilla-context-menu';
import { mapObject } from '@sacredjs/common/object';

export async function sketch<
  TSettings extends SketchSettings, // Settings object
  TPlugins extends object, // Plugins object - settings and apis will be inferred from this
>(
  settings: TSettings & PluginsOptions<TPlugins>, // Settings object + various plugin options (inferred from plugins)
  life: SketchLife<TPlugins, TSettings>, // Life cycle functions
  plugins?: TPlugins, // Plugins object
  pane?: SketchPaneOptions<TSettings>, // Pane options
) {
  let contextMenu: VanillaContextMenu;
  const context: SketchContext<TPlugins, TSettings> = {
    settings,
    props: {} as any,
    // TODO: Add optional resources
    resources: {},
    plugin: {
      apis: {},
      instances: {},
    },
  };

  // Assign the context to the global window object
  window['SketchContext'] = context;

  // Deconstruct sketch life
  let mainInit: MainSketchInit<TPlugins, TSettings>;
  let sketchLife: SketchLifeObject<TPlugins, TSettings>;

  if (typeof life == 'object') sketchLife = life;
  else mainInit = life;

  //#region Settings preparation
  // Merge the settings with the defaults
  mergeDefaults(settings, SketchSettings);

  // Create canvas settings object
  prepareCanvasSettings();

  function prepareCanvasSettings() {
    const canvasSettings = settings.canvas;

    canvasSettings.p5 = { p5 } as any;

    // Set dimensions if they are provided
    if (settings.dimensions) {
      canvasSettings.dimensions = [
        settings.dimensions.width,
        settings.dimensions.height,
      ];
      canvasSettings.units = settings.dimensions.units;
    }
  }
  //#endregion

  //#region Plugins
  // Instantiate plugins
  if (plugins) createPluginInstances();

  // Prepare plugin bindings
  let pluginBindings = preparePluginBindings();

  function preparePluginBindings() {
    let pluginBindings: PaneBindings[] = [];
    for (const [name, instance] of Object.entries(context.plugin.instances)) {
      if (instance.bindings)
        pluginBindings.push(
          mapObject(instance.bindings, (k, v) => [`${name}.${k}`, v]), // Add the plugin prefix to the path
        );
    }
    return pluginBindings;
  }

  function createPluginInstances() {
    for (const key in plugins) {
      const plugin = plugins[key] as Ctor<Plugin>;

      context.plugin.instances[key] = new plugin();
    }
  }

  async function createPluginApis(change: SketchSettingsChange<TSettings>) {
    const { instances, apis } = context.plugin;

    for (const name in instances) {
      const instance = instances[name];
      const options = settings[name] as PluginOptions;

      // If no change or the change affects the plugin - create the API
      if (!change || change.affected(name as any)) {
        const api = apis[name];

        // Dispose the previous API if it exists
        if (api) {
          await api.dispose();
          delete apis[name];
        }

        if (!options.enabled) continue;

        // Create the new API - any data copying should be done inside the plugin
        apis[name] = await instance.createApi(options, context);
      }
    }

    return apis;
  }
  //#endregion

  //#region Sketch pane
  // Create the sketch pane
  context.pane = new SketchPane(
    {
      ...pane,
      pluginBindings,
    },
    settings,
  );

  // Subscribe to the pane changes
  context.pane.onChanged.subscribe((change) => {
    startOrStateChanged(change);
  });

  await context.pane.init();
  //#endregion

  //#region Projection mapping
  context.pMapping = new ProjectionMapping(settings.pMapping);

  // Subscribe to the mapping changes
  context.pMapping.onChanged.subscribe(() => {
    startOrStateChanged(new SketchSettingsChange('mapping.state', null));
  });
  //#endregion

  //#region Message bars
  function messageBars() {
    // Projection mapping message bars
    if (context.pMapping.options.enabled && !context.pMapping.anySurfaces)
      showMessageBar(
        'no-surfaces',
        'No mapping surfaces - add surface or cancel mapping',
        'warning',
      );
    else hideMessageBar('no-surfaces');
  }
  //#endregion

  //#region Start the system - or state changed
  // Initialize the system - run at the beginning and whenever the settings change
  async function startOrStateChanged(
    change: SketchSettingsChange<TSettings> = null,
    createPlugins: boolean = true,
  ) {
    // -----------------------------------
    // ORDER OF EXECUTION IS IMPORTANT
    // -----------------------------------

    // Create plugins according to changes - or all of them at the beginning
    if (createPlugins) {
      try {
        const apis = await createPluginApis(change);

        // Update the props object with the new or existing APIs
        mergeToOrigin(context.props, apis as any);
      } catch (e) {
        console.error('Error creating plugins');
        console.error(e);
        throw e;
      }
    }

    if (!change || change.affected('canvas' as any)) {
      await runCanvasSketch(async () => {
        if (!sketchLife) {
          const life = await mainInit(context.props, change);

          if (typeof life == 'function') {
            // If the main init function returns a function, assign the function to the render property
            // and assign the main init function to the init property
            sketchLife = {
              init: mainInit as any,
              render: life,
            };
          } else {
            // If the main init function returns an object, assign the object to the sketch life
            // And the main init function to the init property
            sketchLife = life;
            sketchLife.init = mainInit as any;
          }
        } else if (sketchLife?.init)
          await sketchLife.init(context.props, change);
      });
    } else {
      // Call the init function if provided
      if (sketchLife?.init) await sketchLife.init(context.props, change);
    }

    // Message bars
    messageBars();

    // If the mapping settings have changed, refresh the mapping
    if (change?.affected('mapping' as any)) context.pMapping.refresh();

    // Context menu
    if (contextMenu) contextMenu.off(); // Remove old one
    if (context.pMapping.options.enabled)
      contextMenu = createContextMenu(context); // Create new one
  }
  //#endregion

  //#region Run the canvas-sketch
  async function runCanvasSketch(init: () => Promise<void>) {
    if (context.sketchManager) {
      context.sketchManager.unload();
      context.sketchManager.unmount();
      context.sketchManager.destroy();
    }

    // Run the canvas sketch
    context.sketchManager = await canvasSketch(async (firstProps: CSProps) => {
      const { p5: p, context: ctx } = firstProps;
      const dContext: DrawingContext = {
        p,
        d2: settings.canvas.context == '2d' ? (ctx as any) : undefined,
        gl: settings.canvas.context == 'webgl' ? (ctx as any) : undefined,
      };

      // Assign state props
      Object.assign(context.props, {
        ...firstProps,
        context: dContext,
      });

      // Set default p5 settings
      setP5DefaultSettings(p);

      // Projection mapping
      context.pMapping.init(dContext);

      // Preload resources if provided
      if (sketchLife?.preload) await sketchLife.preload(context.props);

      // Subscriptions to events if provided
      if (sketchLife?.events) sketchLife.events(context.props);

      await init();

      return {
        resize: (csProps: CSProps) => {
          // If the dimensions are the same, do nothing
          const { width, height } = csProps;
          if (context.props.width === width && context.props.height === height)
            return;

          // Update the state object
          mergeToOrigin(context.props, csProps as any, { context: dContext });

          p.resizeCanvas(width, height);

          startOrStateChanged(null, false);

          // Call the resize function if provided
          if (sketchLife?.resize) sketchLife.resize(context.props);
        },
        render: (csProps: CSProps) => {
          // Multi mapping render

          context.pane?.fpsBegin();

          // Update the state object
          mergeToOrigin(context.props, csProps as any, { context: dContext });

          if (settings.pMapping?.enabled) {
            p.clear();

            if (settings.pMapping?.multi) {
              // Multi display projection mapping
              // Call the render function with a multi display projection mapping callback
              sketchLife.render({
                ...context.props,
                multiMapping: (...displays) =>
                  context.pMapping.render(...displays),
              });
            } else {
              // Single display projection mapping
              if (context.pMapping.anySurfaces)
                context.pMapping.render((dcontext) => {
                  sketchLife.render({ ...context.props, context: dcontext });
                });
            }
          } else {
            // Simple render
            sketchLife.render(context.props);
          }

          context.pane?.fpsEnd();
        },
      };
    }, settings.canvas);
  }
  //#endregion

  return new Promise<SketchContext<TPlugins, TSettings>>(async (resolve) => {
    $(async () => {
      // Set the title
      document.title = `Sketch - ${settings.name}`;

      await startOrStateChanged();

      resolve(context);
    });
  });
}

function setP5DefaultSettings(p: p5) {
  p.disableFriendlyErrors = true;
  p.pixelDensity(1);
  p.angleMode(p.DEGREES);
}
