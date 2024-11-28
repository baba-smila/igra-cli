import { RendererOptions, Renderer } from '@sacredjs/common/class/Renderer';
import { isServer } from '@sacredjs/common/state';
import { Video } from '@sacredjs/common/video';

export type TSRendererOptions = RendererOptions & {
  backend?: 'webgl' | 'webgpu' | 'cpu' | 'gpu';
};

export const TSRendererOptions: TSRendererOptions = {
  ...RendererOptions,
  backend: 'webgl',
};

export abstract class TSRenderer<TData = any> extends Renderer<TData> {
  constructor(
    options: TSRendererOptions,
    video?: Video,
    namespace: string = null,
  ) {
    super(options, video, namespace);
  }

  declare options: TSRendererOptions;

  async init() {
    super.init();

    if (global.tfInitialized) return this;
    global.tfInitialized = true;

    const { useServer, backend } = this.options;

    if (!useServer) {
      let tf;
      if (isServer) {
        switch (backend) {
          case 'gpu':
            tf = require('@tensorflow/tfjs-node-gpu');
            break;
          case 'cpu':
            tf = require('@tensorflow/tfjs-node');
            break;
        }
      } else tf = require('@tensorflow/tfjs');

      await tf.setBackend(isServer ? 'tensorflow' : backend);
      await tf.ready();
    }

    return this;
  }
}
