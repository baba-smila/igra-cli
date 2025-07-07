import { defaults } from '@igrajs/core/defaults';
import { Layer } from './Layer';
import { Animation } from './Animation';
import { SketchContext } from '@igrajs/core';
import { AudioAnalyser } from '@igrajs/audio-analysis';
import { RenderContext } from '@igrajs/core/types/class/RenderContext';
import { Vector, lerp } from '@igrajs/core/math';
import { SceneOptions } from './Scene.types';
import { Container, Graphics } from 'pixi.js';

export class Scene {
  constructor(
    public animation?: Animation,
    public index?: number,
    public options?: SceneOptions,
  ) {
    defaults(options, SceneOptions);

    this.baseUrl = `${animation.baseUrl}/${options.name}`;
    this.layers = options.layers.map((layerOptions, index) => {
      return new Layer(animation, this, index, layerOptions);
    });
  }

  layers: Layer[];
  baseUrl: string;
  startTime: number;
  endTime: number;
  duration: number;
  previousScene: Scene;
  nextScene: Scene;
  context: RenderContext;

  async init(context: SketchContext) {
    const { scenes } = this.animation;
    this.previousScene = scenes[this.index - 1] || scenes[scenes.length - 1];
    this.nextScene = scenes[this.index + 1] || scenes[0];

    this.context = RenderContext.createOffscreen(
      context.width,
      context.height,
      {
        // gl: true,
      },
    );

    const waitAll = this.layers.map((layer) => layer.init(context));

    await Promise.all(waitAll);
  }

  render(
    context: RenderContext,
    time: number,
    audio: AudioAnalyser,
    pov: Vector,
  ) {
    if (!this.isVisible(time)) return;

    const { d2, canvas, width, height } = context;

    // const stage = new Container();

    // if (this.animation.background) {
    //   const background = new Graphics();

    //   stage.addChild(background);
    // }

    // this.layers.forEach((layer) =>
    //   layer.render(this.context, stage, audio, pov),
    // );

    // pixi.render(stage);

    d2.save();
    d2.clearRect(0, 0, width, height);
    if (this.animation.background) {
      d2.fillStyle = this.animation.background.string;
      d2.fillRect(0, 0, width, height);
    }
    // this.applyTransition(context, time);
    this.layers.forEach((layer) =>
      layer.render(context, time, null, audio, pov),
    );
    d2.restore();

    // context.d2.save();
    // // this.applyTransition(context, time);
    // context.d2.drawImage(canvas, 0, 0);
    // context.d2.restore();
  }

  applyTransition(context: RenderContext, time: number) {
    const transition =
      this.options.transition ?? this.animation.options.transition;

    if (!transition || this.animation.scenes.length == 1) return;

    const { d2, width, height } = context;
    const { duration, easing } = this.options.transition;
    const beforeZero = -(this.animation.duration - time);
    const start = this.startTime - duration;
    const transTime = start < 0 ? duration + beforeZero : time - start;

    if (transTime < 0 || transTime > duration) return;

    const progress = transTime / duration;

    const { fade, slide, zoom } = this.options.transition;
    if (fade) d2.globalAlpha = lerp(0, 1, progress, easing);
    if (slide) {
      let target: Vector;
      switch (slide) {
        case 'left':
          target = new Vector(-width, 0);
          break;
        case 'right':
          target = new Vector(width, 0);
          break;
        case 'up':
          target = new Vector(0, -height);
          break;
        case 'down':
          target = new Vector(0, height);
          break;
      }

      const offset = new Vector().lerp(target, progress, easing);

      d2.translate(offset.x, offset.y);
    }
    if (zoom) {
      let scale: number;
      if (zoom == 'out') scale = 1 + 1 * progress;
      else scale = 1 - 1 * progress;

      d2.scale(scale, scale);
    }
  }

  private _started? = false;
  start() {
    if (this._started) return;
    this._started = true;

    try {
      this.layers.forEach((layer) => layer.start());
    } catch {}
  }

  stop() {
    this._started = false;

    this.layers.forEach((layer) => layer.stop());
  }
  isVisible(time: number) {
    if (!this.startTime && !this.endTime) return true;

    const { duration } = this.animation;
    const beforeZero = -(duration - time);

    const start = this.startTime - (this.options.transition?.duration ?? 0);

    return (time >= start && time <= this.endTime) || beforeZero >= start;
  }
}
