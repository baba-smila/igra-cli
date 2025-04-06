import { SketchContext } from '@core';
import {
  AnimationLayerAudioEffect,
  AnimationLayerRandomPosition,
} from './AnimationLayer.types';
import { AnimationScene } from './AnimationScene';
import {
  VideoResource,
  VideoResourceInstance,
  VideoResourceOptions,
} from '@core/resources';
import { ImageResource, ImageResourceInstance } from '@core/resources/image';
import { Animation } from './Animation';
import { RenderContext } from '@core/types';
import { AudioAnalyser } from '@igrajs/audio-analysis';
import { Angle } from '@core/art/angle';
import { Vector } from '@core/art/vector';
import { AnimationSettings } from './AnimationSettings';

/**
 * Represents a layer in an animation, which can be either an image or a video,
 * with optional configurations for interactivity, effects, and positioning.
 */
export class AnimationLayer {
  constructor(
    public animation?: Animation,
    public scene?: AnimationScene,
    public index?: number,
    values?: Partial<AnimationLayer>,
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
  standalone?: boolean;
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
    | AnimationLayerRandomPosition
    | [number, number];
  // Offset for the layer position - whatever it is
  offset?: {
    x?: number;
    y?: number;
  };
  effects?: AnimationLayerEffect[];
  audioResponse?: AnimationLayerAudioEffect;
  videoOptions?: VideoResourceOptions;

  resource?: VideoResourceInstance | ImageResourceInstance;
  width?: number;
  height?: number;

  render?(context: RenderContext, audio?: AudioAnalyser, pov?: Vector) {
    const { d2, width, height } = context;
    const povSettings = this.settings.pov;

    let position: [number, number] = [0, 0]; // Center
    if (this.standalone) position = this.getStandalonePosition(width, height);

    let povScale: number;
    let povOffset: Vector;
    if (povSettings.enable && this.scene?.pov && this.pov) {
      const power = povSettings.power;

      // Add a distance perspective effect using the pov and power by the index
      povScale = 1 + ((this.index * 0.1) / 10) * power;

      povOffset = new Vector(
        -(power * pov.x * this.index),
        -(power * pov.y * this.index),
      );
    }

    const [x, y] = position;
    // Save the current state of the context
    d2.save();

    // Translate to the position of the layer
    d2.translate(x, y);

    // Apply offset if any
    if (this.offset) d2.translate(this.offset.x ?? 0, this.offset.y ?? 0);

    // Apply pov offset if any
    if (povOffset) d2.translate(povOffset.x, povOffset.y);

    // From now on - from the center of the layer
    d2.translate(this.width / 2, this.height / 2);

    // Apply pov scale
    if (povScale) d2.scale(povScale, povScale);

    // Apply audio effects
    const audioEffect = this.getAudioEffect(audio);
    if (audioEffect) {
      if (audioEffect.scale) d2.scale(audioEffect.scale, audioEffect.scale);
      if (audioEffect.rotate) d2.rotate(Angle.degToRad(audioEffect.rotate));
      if (audioEffect.opacity) d2.globalAlpha = audioEffect.opacity;
      if (audioEffect.translateX || audioEffect.translateY)
        d2.translate(audioEffect.translateX ?? 0, audioEffect.translateY ?? 0);
    }

    // Back to normal
    d2.translate(-this.width / 2, -this.height / 2);

    // LOW: Add effects
    d2.drawImage(this.resource.element, 0, 0, this.width, this.height);
    d2.restore();
  }

  private getAudioEffect?(audio: AudioAnalyser) {
    if (!this.audioResponse?.enable || !audio) return null;

    const { by, invert, scale, rotate, opacity, translateX, translateY } =
      this.audioResponse;

    let value = audio.metrics[by] as number;

    if (invert) value = 1 - value;

    const effects = {} as any;

    if (scale) effects.scale = 1 + (value * scale) / 10;
    if (rotate) effects.rotate = value.mapRange(0, 1, -10, 10) * rotate;
    if (opacity) effects.opacity = value * opacity;
    if (translateX) effects.translateX = value * translateX;
    if (translateY) effects.translateY = value * translateY;

    return effects;
  }

  start?(): void {
    this.resource?.start();
  }

  stop?(): void {
    this.resource?.stop();
  }

  getStagedPosition?(width: number, height: number): [number, number] {
    return [width / 2 - this.width / 2, height / 2 - this.height / 2];
  }

  getStandalonePosition?(width: number, height: number): [number, number] {
    if (this.position) {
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

    return [width / 2, height / 2];
  }

  getRandomPosition?(width: number, height: number): [number, number] {
    const randomPosition = this.position as AnimationLayerRandomPosition;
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

  async createResources?(context: SketchContext) {
    const { runtime } = context;

    if (this.type === 'video') {
      this.resource = await runtime.createDynamicResource(VideoResource, {
        ...(this.videoOptions ?? {}),
        source: 'file',
        url: this.url,
        mute: this.mute,
        autoStart: false,
        scale: this.scale,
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

export const AnimationLayerDefaults: AnimationLayer = {
  type: 'video',
  mute: true,
  pov: true,
  standalone: false,
  effects: [],
  audioResponse: {
    enable: false,
    by: 'quarter',
    scale: 1,
  },
};

export type AnimationLayerEffect = {
  enable?: boolean;
  type?: 'blur' | 'invert' | 'grayscale' | 'brightness' | 'contrast';
};
