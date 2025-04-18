import { d } from '@igrajs/core/defaults';
import { Layer, LayerDefaults } from './Layer';
import { Animation } from './Animation';
import { SketchContext } from '@igrajs/core';
import { AnimationSettings } from './AnimationSettings';
import { AudioAnalyser } from '@igrajs/audio-analysis';
import { RenderContext } from '@igrajs/core/types/class/RenderContext';
import { Vector, LerpEasing, lerp } from '@igrajs/core/math';
import { Canvas } from '@igrajs/core/types/Canvas';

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
    this.prevScene = scenes[index == 0 ? scenes.length - 1 : index - 1] || this;
    this.nextScene = scenes[index == scenes.length - 1 ? 0 : index + 1] || this;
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
    transition?: number;
  };
  duration?: number;
  transition?: {
    type: 'fade' | 'slide';
    duration?: number;
    easing?: LerpEasing;
  };
  prevScene?: Scene;
  nextScene?: Scene;

  async init?(context: SketchContext) {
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

    const { d2 } = context;
    d2.save();
    this.applyTransition(context, time);
    this.layers.forEach((layer) => layer.render(context, audio, pov));
    d2.restore();
  }

  applyTransition?(context: RenderContext, time: number) {
    if (!this.transition) return;

    const { d2 } = context;
    const {} = this.transition;
    const { start, end, transition } = this.times;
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
    let { start, end, transition } = this.times;
    const { duration } = this.animation;

    start = start - transition;

    if (start < 0 && time >= end) return time >= duration + start;

    return time >= start && time <= end;
  }
}

export const SceneDefaults: Scene = {
  name: 'Scene',
  layers: [d(LayerDefaults)],
  pov: true,
};
