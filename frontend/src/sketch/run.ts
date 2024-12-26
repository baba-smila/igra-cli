import p5 from 'p5';
import $ from 'jquery';
import canvasSketch from 'canvas-sketch';
import {
  MainSketchInit,
  Props,
  SketchContext,
  SketchLife,
  SketchOptions,
  SketchRender,
  SketchSettings,
} from './types';
import { mergeToOrigin } from '@sacredjs/common/merge';
import { CSProps, SketchLifeObject } from './types';
import {
  Ctor,
  PaneBindings,
  SketchSettingsChange,
} from '@sacredjs/common/types';
import { ProjectionMapping } from '@sacredjs/frontend/mapping';
import { hideMessageBar, showMessageBar } from '@sacredjs/frontend/messagebar';
import { SketchPane } from '@sacredjs/frontend/sketchpane';
import { createContextMenu } from './contextMenu';
import { Plugin, PluginOptions, PluginsOptions } from './plugins';
import VanillaContextMenu from 'vanilla-context-menu';
import { mapObject } from '@sacredjs/common/object';
import { defaults } from '@sacredjs/common/defaults';
import { arrayOrObject, defaultTrue } from '@sacredjs/common/util';
import { CanvasSketchSettings } from 'canvas-sketch-types/canvas-sketch/lib/core/SketchManager';
import { documentReady } from '@sacredjs/frontend/dom';
import { createCanvas } from '@sacredjs/common/createCanvas';
import { DrawingContext } from '@sacredjs/frontend/dContext';

// TODO: Add WebGL support
export async function igra<
  TSettings extends SketchSettings, // Settings object
>(
  settings: TSettings, // Settings object + various plugin options (inferred from plugins)
  life: SketchLife<TSettings>, // Life cycle functions
): Promise<SketchContext<TSettings>>;
export async function igra<
  TSettings extends SketchSettings, // Settings object
  TPlugins extends object = any, // Plugins object - settings and apis will be inferred from this
>(
  settings: TSettings & PluginsOptions<TPlugins>, // Settings object + various plugin options (inferred from plugins)
  life: SketchLife<TSettings, TPlugins>, // Life cycle functions
  options?: SketchOptions<TSettings, TPlugins>,
): Promise<SketchContext<TSettings, TPlugins>>;
export async function igra<
  TSettings extends SketchSettings, // Settings object
  TPlugins extends object = any, // Plugins object - settings and apis will be inferred from this
>(
  settings: TSettings | (TSettings & PluginsOptions<TPlugins>), // Settings object + various plugin options (inferred from plugins)
  life: SketchLife<TSettings, TPlugins>, // Life cycle functions
  options: SketchOptions<TSettings, TPlugins> = {},
): Promise<SketchContext<TSettings, TPlugins>> {
  defaults(options, {
    plugins: {} as TPlugins,
    pane: {},
    bindings: [],
  });

  const { plugins, pane, bindings } = options;

  let contextMenu: VanillaContextMenu;
  const context: SketchContext<TSettings, TPlugins> = {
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
  let mainInit: MainSketchInit<TSettings, TPlugins>;
  let sketchLife: SketchLifeObject<TSettings, TPlugins>;

  if (typeof life == 'object') sketchLife = life;
  else mainInit = life;

  //#region Settings preparation
  // Merge the settings with the defaults
  defaults(settings, SketchSettings);
  //#endregion

  //#region Plugins
  if (plugins) {
    const pluginOptions = settings as PluginsOptions<TPlugins>;

    // Instantiate plugins
    for (const key in plugins) {
      const ctor = plugins[key] as Ctor<Plugin>;
      const plugin = (context.plugin.instances[key] = new ctor());

      // Assign the defaults
      if (!pluginOptions[key]) pluginOptions[key] = {} as any;
      defaults(pluginOptions[key], plugin.defaults);

      if (plugin.loadBindings) await plugin.loadBindings();
    }
  }

  function preparePluginBindings() {
    if (!plugins) return [];

    let pluginBindings: PaneBindings[] = [];

    for (const [name, instance] of Object.entries(context.plugin.instances)) {
      if (instance.bindings)
        pluginBindings.push(
          mapObject(instance.bindings, (key, value) => [
            `${name}.${key}`,
            value,
          ]), // Add the plugin prefix to the path
        );
    }

    return pluginBindings;
  }

  async function createPluginApis(change: SketchSettingsChange<TSettings>) {
    const { instances, apis } = context.plugin;

    for (const name in instances) {
      const instance = instances[name];
      let options = settings[name] as PluginOptions;

      // If no change or the change affects the plugin - create the API
      if (change.affected(name as any)) {
        const api = apis[name];

        // Dispose the previous API if it exists
        if (api) {
          await api.dispose();
          delete apis[name];
        }

        if (!defaultTrue(options.enable)) continue;

        // Create the new API - any data copying should be done inside the plugin
        apis[name] = await instance.createApi(options, context);
      }
    }

    return apis;
  }
  //#endregion

  //#region Sketch pane
  // TODO: Consider splitting pane login from settings load logic
  // Create the sketch pane
  const paneBindings: PaneBindings[] = arrayOrObject(
    bindings ?? pane?.bindings,
  );
  context.pane = new SketchPane(
    {
      ...pane,
      bindings: [...preparePluginBindings(), ...paneBindings],
    },
    settings,
  );

  // TODO: Implement immediate property change
  // Subscribe to the pane changes
  context.pane.onChanged.subscribe((change) => {
    startOrStateChanged(true, change);
  });

  await context.pane.init();
  //#endregion

  //#region Projection mapping
  context.pMapping = new ProjectionMapping(settings.pMapping);

  // Subscribe to the mapping changes
  context.pMapping.onChanged.subscribe(() => {
    startOrStateChanged(false, new SketchSettingsChange('mapping.state', null));
  });
  //#endregion

  //#region Message bars
  function messageBars() {
    // Projection mapping message bars
    if (context.pMapping.options.enable && !context.pMapping.anySurfaces)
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
    createPlugins: boolean = true,
    change: SketchSettingsChange<TSettings> = null,
  ) {
    $('.loader').hide();
    change = change || new SketchSettingsChange<TSettings>();

    // -----------------------------------
    // ORDER OF EXECUTION IS IMPORTANT
    // -----------------------------------

    // Create plugins according to changes - or all of them at the beginning
    if (createPlugins) {
      const apis = await createPluginApis(change);

      for (const name in context.plugin.instances) {
        delete context.props[name];
      }

      // Update the props object with the new or existing APIs
      mergeToOrigin(context.props, apis as any);
    }

    if (change.affected('canvas' as any)) {
      await runCanvasSketch(async () => {
        await initAndRealizeLife(change);
      });
    } else {
      await initAndRealizeLife(change);
    }

    // Only showing the panes here - after all settings have been filled up by the various processes
    if (!pane.hidden) await context.pane.showPanes();

    // Message bars
    messageBars();

    // If the mapping settings have changed, refresh the mapping
    if (change.affected('mapping' as any)) context.pMapping.refresh();

    // Context menu
    if (contextMenu) contextMenu.off(); // Remove old one
    if (context.pMapping.options.enable)
      contextMenu = createContextMenu(context); // Create new one
  }
  //#endregion

  //#region Initialize and realize the life cycle depending on the arguments
  async function initAndRealizeLife(change: SketchSettingsChange<TSettings>) {
    const init = sketchLife?.init || mainInit;
    const life = await init(context.props, change);

    if (typeof life == 'function') {
      // If the main init function returns a function, assign the function to the render property
      // and assign the main init function to the init property
      sketchLife = {
        init: mainInit,
        render: life,
      };
    } else {
      // If the main init function returns an object, assign the object to the sketch life
      // And the main init function to the init property
      sketchLife = life;
      sketchLife.init = mainInit;
    }

    defaults(sketchLife, SketchLifeObject);
  }
  //#endregion

  //#region Run canvas-sketch
  async function runCanvasSketch(init: () => Promise<void>) {
    //#region Prepare canvas settings
    function prepareCsSettings() {
      const {
        canvas,
        canvas: { animation, dimensions: size },
      } = settings;

      const frame = animation.frame || null;
      const time = animation.time || null;
      const duration = animation.duration || null;
      const totalFrames = animation.totalFrames || null;

      const canvasSettings: CanvasSketchSettings = {};

      // Set dimensions if they are provided
      if (size.width || size.height)
        canvasSettings.dimensions = [
          size.width || window.innerWidth,
          size.height || window.innerHeight,
        ];
      else delete size.units;

      delete size.width;
      delete size.height;

      Object.assign(canvasSettings, {
        ...canvas.render,
        ...canvas.dimensions,
        ...canvas.export,
        ...{
          ...animation,
          time,
          frame: time ? undefined : frame,
          duration,
          totalFrames: duration ? undefined : totalFrames,
        },
        p5: { p5 } as any,
      });

      return canvasSettings;
    }
    //#endregion

    //#region Apply props
    function applyProps(csProps: CSProps) {
      Object.assign(context.props, csProps, { settings });
    }
    //#endregion

    // Unload the previous sketch
    if (context.sketchManager) {
      context.sketchManager.unload();
      context.sketchManager.unmount();
      context.sketchManager.destroy();
    }

    // Create canvas settings object
    const canvasSettings = prepareCsSettings();

    // Run canvas sketch and assign the sketch manager to the context
    context.sketchManager = await canvasSketch(async (firstProps: CSProps) => {
      const { p5: p, context: ctx, width, height } = firstProps;

      // Construct drawing context
      const dContext: DrawingContext = (context.dContext = {
        p,
        d2:
          canvasSettings.context == '2d'
            ? (ctx as CanvasRenderingContext2D)
            : undefined,
        // gl: canvasSettings.context == 'webgl' ? (ctx as any) : undefined,
      });

      // Assign first canvas-sketch props
      Object.assign(context.props, {
        ...firstProps, // First canvas-sketch props
        settings, // Settings object
        dContext, // Drawing context
        ...dContext, // Deconstruct drawing context as well
      });

      // Set default p5 settings
      setP5DefaultSettings(p);

      // Projection mapping
      context.pMapping.init(dContext);

      // Preload resources if provided
      if (sketchLife?.preload) await sketchLife.preload(context.props);

      // Subscriptions to events if provided
      if (sketchLife?.events) sketchLife.events(context.props);

      // Initialize the sketch
      await init();

      //#region Double buffering and async support
      // CONSIDER: Add double buffering support for p5 with p5.Graphics
      let sketchRender: SketchRender<TSettings, TPlugins>;
      let dbDContext: DrawingContext;
      if (sketchLife.doubleBuffer) {
        const offscreen = createCanvas(width, height, true);
        dbDContext = {
          ...dContext,
          d2: offscreen.context,
          // How do we implement p5?
        };

        function renderOffscreenToMain() {
          dContext.d2.clearRect(0, 0, width, height);
          dContext.d2.drawImage(offscreen.canvas, 0, 0, width, height);
        }

        function prepareDBProps(props: Props<TSettings, TPlugins>) {
          return {
            ...props,
            context: offscreen.context,
            dContext: dbDContext,
          };
        }

        // Check if the render function is async
        const isAsync =
          sketchLife.render({
            ...context.props,
            context: offscreen.context,
            dContext: dbDContext,
          }) instanceof Promise;

        if (isAsync) {
          const asyncRender = sketchLife.render as SketchRender<
            TSettings,
            TPlugins,
            true
          >;

          sketchRender = (props) => {
            context.pane?.fpsBegin();

            // Render the sketch to the offscreen canvas
            asyncRender(prepareDBProps(props)).then(() => {
              renderOffscreenToMain();

              context.pane?.fpsEnd();
            });
          };
        } else {
          sketchRender = (props) => {
            context.pane?.fpsBegin();

            // Render the sketch to the offscreen canvas
            sketchLife.render(prepareDBProps(props));

            // Don't wait, it's synchronous
            renderOffscreenToMain();

            context.pane?.fpsEnd();
          };
        }
      } else
        sketchRender = (props) => {
          context.pane?.fpsBegin();

          sketchLife.render(props);

          context.pane?.fpsEnd();
        };
      //#endregion

      //#region Project mapping related
      // For performance reasons, we don't want to ask those questions every frame
      let render: () => void;
      if (settings.pMapping?.enable) {
        render = () => {
          p.clear();

          if (settings.pMapping?.multi) {
            // Multi display projection mapping
            // Call the render function with a multi display projection mapping callback
            sketchRender({
              ...context.props,
              multiMapping: (...displays) =>
                context.pMapping.render(dbDContext ?? dContext, ...displays),
            });
          } else {
            // Single display projection mapping
            if (context.pMapping.anySurfaces)
              context.pMapping.render(dbDContext ?? dContext, (dContext) => {
                sketchLife.render({ ...context.props, dContext });
              });
          }
        };
      } else render = () => sketchRender(context.props); // Simple render
      //#endregion

      return {
        resize: (csProps: CSProps) => {
          // If the dimensions are the same, do nothing
          const { width, height } = csProps;
          if (context.props.width === width && context.props.height === height)
            return;

          // Update the state object
          applyProps(csProps);

          // p.resizeCanvas(width, height);

          startOrStateChanged(false);

          // Call the resize function if provided
          if (sketchLife?.resize) sketchLife.resize(context.props);
        },
        render: (csProps: CSProps) => {
          applyProps(csProps);

          render();
        },
      };
    }, canvasSettings);
  }
  //#endregion

  await documentReady();

  // Set the title
  document.title = `IGRA - ${settings.name}`;

  await startOrStateChanged();

  return context;
}

function setP5DefaultSettings(p: p5) {
  p.disableFriendlyErrors = true;
  p.pixelDensity(1);
  p.angleMode(p.DEGREES);
  p.noStroke();
  p.noFill();
}
