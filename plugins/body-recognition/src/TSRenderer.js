import { RendererOptions, Renderer } from '@igrajs/base/class/index.js';
import { isServer } from '@igrajs/base/state.js';
export const TSBackend = ['webgl', 'webgpu', 'cpu', 'gpu'];
export const TSRendererOptions = {
    ...RendererOptions,
    backend: 'webgl',
};
export class TSRenderer extends Renderer {
    constructor(options, video, namespace = null) {
        super(options, video, namespace);
    }
    async init() {
        super.init();
        if (global.tfInitialized)
            return this;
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
            }
            else
                tf = require('@tensorflow/tfjs');
            await tf.setBackend(isServer ? 'tensorflow' : backend);
            await tf.ready();
        }
        return this;
    }
}
//# sourceMappingURL=TSRenderer.js.map