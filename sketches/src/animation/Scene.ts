import { d } from '@igrajs/core/defaults';
import { Layer, LayerDefaults } from './Layer';
import { Animation } from './Animation';
import { SketchContext } from '@igrajs/core';
import { AnimationSettings } from './AnimationSettings';
import { AudioAnalyser } from '@igrajs/audio-analysis';
import { RenderContext } from '@igrajs/core/types/class/RenderContext';
import { Vector, LerpEasing, lerp } from '@igrajs/core/math';

export class Scene {
  constructor(
    public animation?: Animation,
    public index?: number,
    values?: Scene,
  ) {
    Object.assign(this, values);

    this.settings = this.animation?.settings;
    this.baseUrl = `${animation.baseUrl}/${index + 1}`;
    this.layers = this.layers.map((layer, index) => {
      return new Layer(animation, this, index, layer);
    });
    const { scenes } = this.animation;
    // this.prevScene = scenes[index == 0 ? scenes.length - 1 : index - 1] || this;
    // this.nextScene = scenes[index == scenes.length - 1 ? 0 : index + 1] || this;
  }

  name?: string;
  settings?: AnimationSettings;
  baseUrl?: string;
  layers: Layer[];
  pov?: boolean;
  mirror?: boolean;
  times?: {
    start?: number;
    end?: number;
  };
  duration?: number;
  transition?: {
    fade?: boolean;
    slide?: 'left' | 'right' | 'up' | 'down';
    zoom?: 'in' | 'out';
    duration?: number;
    easing?: LerpEasing;
  };
  // prevScene?: Scene;
  // nextScene?: Scene;
  context?: RenderContext;

  async init?(context: SketchContext) {
    this.context = RenderContext.createOffscreen(context.width, context.height);

    for (const layer of this.layers) {
      await layer.init(context);
    }
  }

  render?(
    context: RenderContext,
    time: number,
    audio: AudioAnalyser,
    pov: Vector,
  ) {
    if (!this.isVisible(time)) return;

    const { d2, canvas } = this.context;

    if (this.animation.background) {
      d2.fillStyle = this.animation.background.string;
      d2.fillRect(0, 0, context.width, context.height);
    } else d2.clearRect(0, 0, context.width, context.height);

    this.layers.forEach((layer) => layer.render(this.context, audio, pov));

    context.d2.save();
    this.applyTransition(context, time);
    context.d2.drawImage(canvas, 0, 0);
    context.d2.restore();
  }

  applyTransition?(context: RenderContext, time: number) {
    if (!this.transition) return;

    const { d2, width, height } = context;
    const { duration, easing } = this.transition;
    const beforeZero = -(this.animation.duration - time);
    const start = this.times.start - duration;
    const transTime = start < 0 ? duration + beforeZero : time - start;

    if (transTime < 0 || transTime > duration) return;

    const progress = transTime / duration;

    const { fade, slide, zoom } = this.transition;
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
  start?() {
    if (this._started) return;
    this._started = true;

    try {
      this.layers.forEach((layer) => layer.start());
    } catch {}
  }

  stop?() {
    this._started = false;

    this.layers.forEach((layer) => layer.stop());
  }
  isVisible?(time: number) {
    let { start, end } = this.times;
    const { duration } = this.animation;
    const beforeZero = -(duration - time);

    start = start - (this.transition?.duration ?? 0);

    return (time >= start && time <= end) || beforeZero >= start;
  }
}

export const SceneDefaults: Scene = {
  name: 'Scene',
  layers: [d(LayerDefaults)],
  pov: true,
};
