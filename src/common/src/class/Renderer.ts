import { UpdatableOptions, Updatable } from './Updatable';
import { Dimensions } from '@sacredjs/common/types';
import { Canvas, createCanvas } from '@sacredjs/common/createCanvas';
import { Video } from '@sacredjs/common/video';

export type RendererOptions = UpdatableOptions & {
  enabled?: boolean;
  render?: boolean;
  dimensions?: Dimensions;
};

export const RendererOptions: RendererOptions = {
  ...UpdatableOptions,
  enabled: true,
};

export abstract class Renderer<TData = any> extends Updatable<TData> {
  constructor(
    options: RendererOptions,
    video?: Video,
    namespace: string = null,
  ) {
    super(options, namespace);

    this.video = video;
    this.dimensions ??=
      video?.dimensions ?? video?.options.dimensions ?? options.dimensions;
  }

  async init() {
    super.init();

    this.createElements();

    return this;
  }

  async initVideo() {
    await this.video.init();

    this.dimensions = this.video.dimensions;
  }

  abstract render(): Promise<void>;
  protected async internalUpdate(): Promise<void> {
    if (!this.options.enabled) return;

    this.render();
  }

  protected createElements() {
    const { canvas, context } = createCanvas(this.dimensions);

    this.canvas = canvas;
    this.context = context;
  }

  protected flip(permanent: boolean) {
    if (!permanent) this.context.save();
    this.context.translate(this.dimensions.width, 0);
    this.context.scale(-1, 1);
    if (!permanent) this.context.restore();
  }

  protected clear() {
    this.context.clearRect(0, 0, this.dimensions.width, this.dimensions.height);
  }

  video: Video;
  dimensions: Dimensions;
  canvas: Canvas;
  context: CanvasRenderingContext2D;
  imageData: ImageData;
}
