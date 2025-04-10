import { d } from '@igrajs/core/defaults';
import { Layer, LayerDefaults } from './Layer';
import { Animation } from './Animation';
import { SketchContext } from '@igrajs/core';
import { AnimationSettings } from './AnimationSettings';
import { AudioAnalyser } from '@igrajs/audio-analysis';
import { RenderContext } from '@igrajs/core/types/class/RenderContext';
import { Vector, LerpEasing } from '@igrajs/core/math';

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
  }

  name?: string;
  settings?: AnimationSettings;
  baseUrl?: string;
  layers: Layer[];
  pov?: boolean;
  mirror?: boolean;
  startTime?: number;
  endTime?: number;
  duration?: number;
  transition?: {
    type: 'fade' | 'slide';
    duration?: number;
    easing?: LerpEasing;
  };
  private _started? = false;

  render?(
    context: RenderContext<HTMLCanvasElement | OffscreenCanvas>,
    time: number,
    audio: AudioAnalyser,
    pov: Vector,
  ) {
    if (!this.isActive(time)) return;

    this.layers.forEach((layer) => layer.render(context, audio, pov));
  }

  start?() {
    if (this._started) return;
    this._started = true;

    this.layers.forEach((layer) => layer.start());
  }

  stop?() {
    this._started = false;

    this.layers.forEach((layer) => layer.stop());
  }

  isActive?(time: number) {
    return (
      (!this.startTime || this.startTime >= time) &&
      (!this.endTime || this.endTime <= time)
    );
  }

  async createResources?(context: SketchContext) {
    for (const layer of this.layers) {
      await layer.createResources(context);
    }
  }
}

export const SceneDefaults: Scene = {
  name: 'Scene',
  layers: [d(LayerDefaults)],
  pov: true,
};
