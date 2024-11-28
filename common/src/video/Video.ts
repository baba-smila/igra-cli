import { Subject } from 'rxjs';
import { GenericImageData, VideoSource } from './Video.types';
import { VideoOptions } from './Video.options';
import { Dimensions } from '@sacredjs/common/types';
import { mergeDefaults } from '@sacredjs/common/merge';
import { IDisposable } from '@sacredjs/common/interfaces';

export abstract class Video implements IDisposable {
  constructor(options: VideoOptions) {
    this.options = mergeDefaults(options, VideoOptions);

    this.dimensions = this.options.dimensions;
    this.fps = this.options.fps;
  }

  async dispose() {
    if (this.videoSource) this.videoSource.dispose();
  }

  options: VideoOptions;
  dimensions: Dimensions;
  fps: number;
  videoSource: VideoSource;
  imageData: GenericImageData;

  onFrame: Subject<void> = new Subject();

  abstract createVideoSource(): Promise<VideoSource>;

  _initialized = false;
  async init() {
    if (this._initialized) return;
    this._initialized = true;

    this.videoSource = await this.createVideoSource();
  }
}
