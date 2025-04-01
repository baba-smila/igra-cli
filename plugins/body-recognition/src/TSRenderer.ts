import { RendererOptions, Renderer } from '@core/types/class/index.js';
import { _global, isServer } from '@core/internal/state.js';
import { VideoResourceInstance } from '@core/resources/index.js';

export type TSBackend = 'webgl' | 'webgpu' | 'cpu' | 'gpu';
export const TSBackend: TSBackend[] = ['webgl', 'webgpu', 'cpu', 'gpu'];

export type TSRendererOptions = RendererOptions & {
  backend?: TSBackend;
};

export const TSRendererOptions: TSRendererOptions = {
  ...RendererOptions,
  backend: 'webgl',
};

export abstract class TSRenderer extends Renderer {
  constructor(options: TSRendererOptions, video?: VideoResourceInstance) {
    super(options, video);
  }

  declare options: TSRendererOptions;

  async init() {
    super.init();

    if (_global.tfInitialized) return this;
    _global.tfInitialized = true;

    const { backend } = this.options;

    let tf = await import('@tensorflow/tfjs');

    await tf.setBackend(isServer ? 'tensorflow' : backend);
    await tf.ready();

    return this;
  }
}
