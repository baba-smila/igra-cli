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

export abstract class TSRenderer<TData = any> extends Renderer<TData> {
  constructor(
    options: TSRendererOptions,
    video?: VideoResourceInstance,
    namespace: string = null,
  ) {
    super(options, video, namespace);
  }

  declare options: TSRendererOptions;

  async init() {
    super.init();

    if (_global.tfInitialized) return this;
    _global.tfInitialized = true;

    const { useServer, backend } = this.options;

    if (!useServer) {
      let tf;
      if (isServer) {
        switch (backend) {
          case 'gpu':
            tf = await import('@tensorflow/tfjs-node-gpu');
            break;
          case 'cpu':
            tf = await import('@tensorflow/tfjs-node');
            break;
        }
      } else tf = await import('@tensorflow/tfjs');

      await tf.setBackend(isServer ? 'tensorflow' : backend);
      await tf.ready();
    }

    return this;
  }
}
