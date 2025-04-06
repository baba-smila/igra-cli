import { d } from '@core/defaults';
import { AnimationLayer, AnimationLayerDefaults } from './AnimationLayer';
import { Animation } from './Animation';
import { SketchContext } from '@core';
import { AnimationSettings } from './AnimationSettings';

export class AnimationScene {
  constructor(
    public animation?: Animation,
    values?: Partial<AnimationScene>,
  ) {
    Object.assign(this, values);

    this.settings = this.animation?.settings;
    this.baseUrl = `${animation.baseUrl}/${this.name}`;
    this.layers = this.layers.map((layer, index) => {
      return new AnimationLayer(animation, this, index, layer);
    });
  }

  name: string;
  settings?: AnimationSettings;
  baseUrl?: string;
  layers: AnimationLayer[];
  pov?: boolean;
  startTime?: number;
  endTime?: number;
  private _started? = false;

  start?() {
    if (this._started) return;
    this._started = true;

    this.layers.forEach((layer) => layer.start());
  }

  stop?() {
    this._started = false;

    this.layers.forEach((layer) => layer.stop());
  }

  shouldShow?(time: number) {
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

export const AnimationSceneDefaults: AnimationScene = {
  name: 'Scene',
  layers: [d(AnimationLayerDefaults)],
  pov: true,
};
