import { BodyRecognition } from './BodyRecognition.js';
import { BodyRecognitionOptions } from './BodyRecognition.types.js';
import { createVideoResource, VideoResourceSource, } from '@igrajs/base/resources/video/index.js';
import { getDevices } from '@igrajs/base/device.js';
import { TSBackend } from './TSRenderer.js';
export class BodyRecognitionPlugin {
    defaults = BodyRecognitionOptions;
    options;
    bindings = {
        device: {
            options: null,
        },
        source: {
            options: VideoResourceSource.toObject(),
        },
        backend: {
            options: TSBackend.toObject(),
        },
    };
    async loadBindings() {
        const devices = await getDevices('video');
        this.bindings.device.options = devices.toObject((device) => device.label, (_, index) => index);
    }
    async createApi(options, _context) {
        const video = await createVideoResource(options);
        const bodyRecognition = new BodyRecognition(video, options);
        await bodyRecognition.init();
        return bodyRecognition;
    }
}
//# sourceMappingURL=BodyRecognition.plugin.js.map