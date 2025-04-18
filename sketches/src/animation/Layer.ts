import { SketchContext } from '@igrajs/core';
import { LayerAudioResponse, LayerRandomPosition } from './Layer.types';
import { Scene } from './Scene';
import {
  VideoResource,
  VideoResourceInstance,
  VideoResourceOptions,
} from '@igrajs/core/resources';
import {
  ImageResource,
  ImageResourceInstance,
} from '@igrajs/core/resources/image';
import { Animation } from './Animation';
import { AudioAnalyser } from '@igrajs/audio-analysis';
import { Angle } from '@igrajs/core/math';
import { Vector } from '@igrajs/core/math/Vector';
import { AnimationSettings } from './AnimationSettings';
import { applyFilter, Filter } from '@igrajs/core/art/style';
import { d } from '@igrajs/core/defaults';
import { RenderContext } from '@igrajs/core/types/class/RenderContext';
import '@igrajs/core/extensions';

/**
 * Represents a layer in an animation, which can be either an image or a video,
 * with optional configurations for interactivity, effects, and positioning.
 */
export class Layer {
  constructor(
    public animation?: Animation,
    public scene?: Scene,
    public index?: number,
    values?: Layer,
  ) {
    Object.assign(this, values);

    this.settings = this.animation?.settings;
    const ext = this.type === 'video' ? 'webm' : 'png';
    this.url ??= `${scene?.baseUrl}/${this.file ?? index}.${ext}`;
  }

  name?: string;
  settings?: AnimationSettings;
  url?: string;
  file?: string;
  type?: 'video' | 'image';
  mute?: boolean;
  pov?: boolean;
  mirror?: boolean;
  scale?: number;
  position?:
    | 'center'
    | 'top-left'
    | 'top-right'
    | 'top-center'
    | 'bottom-left'
    | 'bottom-right'
    | 'bottom-center'
    | 'middle-left'
    | 'middle-right'
    | LayerRandomPosition
    | [number, number];
  // Offset for the layer position - whatever it is
  offset?: {
    x?: number;
    y?: number;
  };
  filter?: Filter;
  audioResponse?: LayerAudioResponse;
  videoOptions?: VideoResourceOptions;

  resource?: VideoResourceInstance | ImageResourceInstance;
  width?: number;
  height?: number;

  render?(context: RenderContext, audio?: AudioAnalyser, pov?: Vector) {
    const { d2, width, height } = context;

    let position: [number, number] = [0, 0]; // Center
    if (this.position) position = this.calculatePosition(width, height);

    const [x, y] = position;
    // Save the current state of the context
    d2.save();

    // Translate to the position of the layer
    d2.translate(x + (this.offset?.x ?? 0), y + (this.offset?.y ?? 0));

    // From now on - from the center of the layer
    d2.translate(this.width / 2, this.height / 2);

    this.applyPOV(context, width, height, pov);
    this.applyAudioResponse(context, audio);

    if (this.scale) d2.scale(this.scale, this.scale);

    d2.translate(-this.width / 2, -this.height / 2);

    // if (this.filter) applyFilter(context, this.filter);

    d2.drawImage(this.resource.element, 0, 0);

    // d2.filter = 'none';

    d2.restore();
  }

  private applyPOV?(
    context: RenderContext,
    width: number,
    height: number,
    pov: Vector,
  ) {
    let { enable, range, distance, axis } = this.settings.pov;

    if (!enable || !this.scene?.pov || !this.pov || !pov) return;

    const { d2 } = context;
    const mirror =
      this.mirror ?? this.scene?.mirror ?? this.animation.settings.pov.mirror;

    // Can be calculated uphand
    let layerFactor = this.index / (this.scene.layers.length - 1);
    const offsetRange = {
      x: (width / 2) * (range / 100) * layerFactor,
      y: (height / 2) * (range / 100) * layerFactor,
    };
    let offset = new Vector(
      axis.includes('x')
        ? -pov.x.map(-(width / 2), width / 2, -offsetRange.x, offsetRange.x)
        : 0,
      axis.includes('y')
        ? -pov.y.map(-(width / 2), height / 2, -offsetRange.y, offsetRange.y)
        : 0,
    );
    //////

    // Scale according to the power of offset range (multiplied by 2, for both sides of the center)
    const scale = {
      x: 1 + (offsetRange.x / width) * 2,
      y: 1 + (offsetRange.y / height) * 2,
    };

    // Distance
    if (axis.includes('z')) {
      const factor = (1 - pov.z / distance) / 10;
      scale.x *= 1 + factor;
      scale.y *= 1 + factor;
    }

    if (mirror) offset.x = -offset.x;

    d2.transform(scale.x, 0, 0, scale.y, offset.x, offset.y);
  }

  private applyAudioResponse?(context: RenderContext, audio: AudioAnalyser) {
    if (!this.audioResponse?.enable || !audio) return null;

    const { d2 } = context;
    const { by, invert, scale, rotate, opacity, translateX, translateY } =
      this.audioResponse;

    let value = audio.metrics[by] as number;

    if (invert) value = 1 - value;

    const effects = {} as any;

    if (scale) d2.scale(1 + (value * scale) / 10, 1 + (value * scale) / 10);
    if (rotate) d2.rotate(Angle.degToRad(value.map(0, 1, -10, 10) * rotate));
    if (opacity) d2.globalAlpha = value * opacity;
    if (translateX || translateY)
      d2.translate(
        translateX ? value * translateX : 0,
        translateY ? value * translateY : 0,
      );

    return effects;
  }

  start?(): void {
    this.resource?.start?.();
  }

  stop?(): void {
    this.resource?.stop?.();
  }

  calculatePosition?(width: number, height: number): [number, number] {
    if (!this.position) return [0, 0];

    let position: [number, number];
    if (typeof this.position === 'object') {
      if (Array.isArray(this.position)) position = this.position;
      else position = this.getRandomPosition(width, height);
    } else {
      const center = width / 2 - this.width / 2;
      const middle = height / 2 - this.height / 2;
      const bottom = height - this.height;
      const right = width - this.width;

      const positions = {
        center: [center, middle],
        'top-left': [0, 0],
        'top-right': [0, right],
        'top-center': [center, 0],
        'bottom-left': [0, bottom],
        'bottom-right': [right, bottom],
        'bottom-center': [center, bottom],
        'middle-left': [0, middle],
        'middle-right': [right, middle],
      };

      position = positions[this.position] as [number, number];
    }

    return position;
  }

  getRandomPosition?(width: number, height: number): [number, number] {
    const randomPosition = this.position as LayerRandomPosition;
    const xAxis = randomPosition.axis?.includes('x');
    const yAxis = randomPosition.axis?.includes('y');

    let rangeX = randomPosition.range?.x ?? [0, width];
    let rangeY = randomPosition.range?.y ?? [0, height];

    if (randomPosition.allowExit) {
      let exitSize = [this.width, this.height];
      if (typeof randomPosition.allowExit === 'number') {
        exitSize = [
          this.width * randomPosition.allowExit,
          this.height * randomPosition.allowExit,
        ];
      }

      rangeX = [rangeX[0] - exitSize[0], rangeX[1] + exitSize[0]];
      rangeY = [rangeY[0] - exitSize[1], rangeY[1] + exitSize[1]];
    }

    const x = Math.random() * (rangeX[1] - rangeX[0]) + rangeX[0];
    const y = Math.random() * (rangeY[1] - rangeY[0]) + rangeY[0];

    return [
      xAxis ? x : width / 2 - this.width / 2,
      yAxis ? y : height / 2 - this.height / 2,
    ];
  }

  async init?(context: SketchContext) {
    await this.createResource(context);
  }

  async createResource?(context: SketchContext) {
    const { runtime } = context;

    if (this.type === 'video') {
      this.resource = await runtime.createDynamicResource(VideoResource, {
        ...(this.videoOptions ?? {}),
        source: 'file',
        url: this.url,
        mute: this.mute,
        autoStart: false,
      });
    } else {
      this.resource = await runtime.createDynamicResource(ImageResource, {
        url: this.url,
      });
    }

    this.width = this.resource.width;
    this.height = this.resource.height;
  }
}

export const LayerDefaults: Layer = {
  type: 'video',
  mute: true,
  pov: true,
  filter: d(Filter),
  audioResponse: {
    enable: false,
    by: 'quarter',
    scale: 1,
  },
};
