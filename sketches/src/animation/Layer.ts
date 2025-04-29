import { SketchContext } from '@igrajs/core';
import { LayerOptions, LayerRandomPosition } from './Layer.types';
import { Scene } from './Scene';
import { VideoResource, VideoResourceInstance } from '@igrajs/core/resources';
import {
  ImageResource,
  ImageResourceInstance,
} from '@igrajs/core/resources/image';
import { Animation } from './Animation';
import { applyAudioResponse, AudioAnalyser } from '@igrajs/audio-analysis';
import { Vector } from '@igrajs/core/math/Vector';
import { defaults } from '@igrajs/core/defaults';
import { RenderContext } from '@igrajs/core/types/class/RenderContext';
import '@igrajs/core/extensions';
import * as Pixi from 'pixi.js';
import { scale } from '@igrajs/core/math';

/**
 * Represents a layer in an animation, which can be either an image or a video,
 * with optional configurations for interactivity, effects, and positioning.
 */
export class Layer {
  constructor(
    public animation?: Animation,
    public scene?: Scene,
    public index?: number,
    public options?: LayerOptions,
  ) {
    defaults(options, LayerOptions);

    const ext = this.options.type === 'image' ? 'png' : 'webm';
    this.url ??= `${scene.baseUrl}/` + (this.options.file ?? `${index}.${ext}`);
  }

  url: string;
  context?: RenderContext;
  resource: VideoResourceInstance | ImageResourceInstance;
  texture?: Pixi.Texture;
  width: number;
  height: number;

  render(
    context: RenderContext,
    time: number,
    stage: Pixi.Container,
    audio?: AudioAnalyser,
    pov?: Vector,
  ) {
    if (!this.options.visible) return;

    const { width, height, d2, canvas } = context;

    const position = this.calculatePosition(width, height);
    const offset = Vector.resolve(this.options.offset);

    // Save the current state of the context
    d2.save();

    // if (!this.options.repeat || ) d2.translate(position.x, position.y);

    this.applyBehavior(context, time);

    d2.translate(offset.x, offset.y);

    d2.translate(position.x + this.width / 2, position.y + this.height / 2);
    this.applyPOV(context, pov);
    applyAudioResponse(context, audio, this.options.audioResponse);
    d2.translate(
      -(position.x + this.width / 2),
      -(position.y + this.height / 2),
    );

    // if (this.options.filter) applyFilter(context, this.options.filter);
    this.draw(context, position);
    // clearFilter(context);

    d2.restore();

    // d2.drawImage(canvas, 0, 0);

    // this.texture.update(); // Update the texture
    // const sprite = Pixi.Sprite.from(this.texture); // Create a sprite from the texture

    // stage.addChild(sprite);

    // Clear canvas
    // d2.clearRect(0, 0, width, height);
  }

  private draw(context: RenderContext, position: Vector) {
    const { d2 } = context;

    if (this.options.opacity) d2.globalAlpha = this.options.opacity;

    if (this.options.repeat) {
      const tiles = this.generateTiles(context, position);
      for (const tile of tiles) {
        d2.drawImage(
          this.resource.element,
          tile.x,
          tile.y,
          this.width,
          this.height,
        );
      }
    } else {
      d2.drawImage(
        this.resource.element,
        position.x,
        position.y,
        this.width,
        this.height,
      );
    }
  }

  generateTiles(context: RenderContext, position: Vector): Vector[] {
    const tiles: Vector[] = [];
    const repeat = this.options.repeat;

    const offsetX = position.x % this.width;
    const offsetY = position.y % this.height;

    const baseX = offsetX > 0 ? offsetX - this.width : offsetX;
    const baseY = offsetY > 0 ? offsetY - this.height : offsetY;

    const countX = repeat.includes('x')
      ? Math.ceil((context.width - baseX) / this.width)
      : 1;
    const countY = repeat.includes('y')
      ? Math.ceil((context.height - baseY) / this.height)
      : 1;

    for (let i = 0; i < countX; i++) {
      for (let j = 0; j < countY; j++) {
        tiles.push(new Vector(baseX + i * this.width, baseY + j * this.height));
      }
    }

    return tiles;
  }

  private applyBehavior(context: RenderContext, time: number) {
    const { width, height, d2 } = context;
    const sceneTime = time - this.scene.startTime;
    const progress = sceneTime / this.scene.duration;
    const { enable, move, speed } = this.options.behavior ?? {};

    if (!enable) return;

    switch (move) {
      case 'left':
        d2.translate(-width * progress * speed, 0);
        break;
      case 'right':
        d2.translate(width * progress * speed, 0);
        break;
      case 'up':
        d2.translate(0, -height * progress * speed);
        break;
      case 'down':
        d2.translate(0, height * progress * speed);
        break;
    }
  }

  private applyPOV(context: RenderContext, pov: Vector) {
    const options = {
      ...this.animation.options.pov,
      ...(this.scene.options.pov ?? {}),
      ...(this.options.pov ?? {}),
    };

    let { enable, range, distance, axis, mirror } = options;
    const { width, height, d2 } = context;

    if (!enable || !pov) return;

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
    if (axis.includes('z') && pov.z) {
      const factor = 1 - pov.z / distance;

      scale.x *= 1 + factor;
      scale.y *= 1 + factor;
    }

    if (mirror) offset.x = -offset.x;

    d2.scale(scale.x, scale.y);
    d2.translate(offset.x, offset.y);
  }

  start(): void {
    this.resource?.start?.();
  }

  stop(): void {
    this.resource?.stop?.();
  }

  calculatePosition(width: number, height: number): Vector {
    let { position } = this.options;

    if (!position) position = 'center';
    if (position == 'center') position = ['center', 'middle'];

    if (!Array.isArray(position)) return this.getRandomPosition(width, height);
    else {
      const x = position[0];
      const y = position[1];
      const pos = {
        left: 0,
        top: 0,
        center: width / 2 - this.width / 2,
        middle: height / 2 - this.height / 2,
        bottom: height - this.height,
        right: width - this.width,
      };

      return new Vector(pos[x] ?? x, pos[y] ?? y);
    }
  }

  private _randomPosition?: Vector;
  private _lastRandomPosTime = 0;
  getRandomPosition(width: number, height: number): Vector {
    // let { duration } = this.options.position as LayerRandomPosition;

    if (!this._randomPosition)
      return this.calculateRandomPosition(width, height);

    return this._randomPosition;
  }

  private calculateRandomPosition(width: number, height: number) {
    let { allowExit, audio, axis, range, duration } = this.options
      .position as LayerRandomPosition;

    const xAxis = axis?.includes('x');
    const yAxis = axis?.includes('y');

    let rangeX = range?.x ?? [0, width];
    let rangeY = range?.y ?? [0, height];

    if (allowExit) {
      let exitSize = [this.width, this.height];
      if (typeof allowExit === 'number') {
        exitSize = [this.width * allowExit, this.height * allowExit];
      }

      rangeX = [rangeX[0] - exitSize[0], rangeX[1] + exitSize[0]];
      rangeY = [rangeY[0] - exitSize[1], rangeY[1] + exitSize[1]];
    }

    const x = Math.random() * (rangeX[1] - rangeX[0]) + rangeX[0];
    const y = Math.random() * (rangeY[1] - rangeY[0]) + rangeY[0];

    this._lastRandomPosTime = Date.now();
    this._randomPosition = new Vector(
      xAxis ? x : width / 2 - this.width / 2,
      yAxis ? y : height / 2 - this.height / 2,
    );

    return this._randomPosition;
  }

  async init(context: SketchContext) {
    await this.createResource(context);

    // this.texture = Pixi.Texture.from(this.resource.element);
    // const source = this.texture._source as any;
    // // Tweak for disabling Pixi's autoUpdate
    // source.autoUpdate = source._autoUpdate = false;
    // source.updateFrame = source._videoFrameRequestCallback = () => {};
    this.context = RenderContext.createOffscreen(context.width, context.height);
  }

  async createResource(context: SketchContext) {
    const { runtime } = context;

    if (this.options.type === 'image' || this.options.file?.endsWith('.png')) {
      this.resource = await runtime.createDynamicResource(ImageResource, {
        url: this.url,
      });
    } else {
      const randomPosition = typeof this.options.position == 'object';
      this.resource = await runtime.createDynamicResource(VideoResource, {
        ...(this.options.video ?? {}),
        source: 'file',
        url: this.url,
        mute: this.options.mute,
        autoStart: false,
        triggerOnFrame: randomPosition,
      });

      if (randomPosition)
        this.resource.onStart(() => (this._randomPosition = undefined));
    }

    this.width = this.resource.width;
    this.height = this.resource.height;

    this.scaling(context);
  }

  private scaling(context: SketchContext) {
    if (!this.options.scale) return;

    const { width, height } = scale(this, context, this.options.scale);

    this.width = width;
    this.height = height;
  }
}
