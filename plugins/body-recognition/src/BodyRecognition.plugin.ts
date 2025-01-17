import { BodyRecognition } from './BodyRecognition.js';
import { Plugin } from '@igrajs/core/types/plugins.js';
import { IgraContext } from '@igrajs/core/types/IgraContext.js';
import { BodyRecognitionOptions } from './BodyRecognition.types.js';
import { PaneBindings } from '@igrajs/base/types/index.js';
import {
  createVideoResource,
  VideoResourceSource,
} from '@igrajs/base/resources/video/index.js';
import { getDevices } from '@igrajs/base/device.js';
import { TSBackend } from './TSRenderer.js';

export class BodyRecognitionPlugin
  implements Plugin<BodyRecognition, BodyRecognitionOptions>
{
  defaults: BodyRecognitionOptions = BodyRecognitionOptions;
  options: BodyRecognitionOptions;
  bindings: PaneBindings<BodyRecognitionOptions> = {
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

    this.bindings.device.options = devices.toObject(
      (device) => device.label,
      (_, index) => index,
    );
  }

  async createApi(options: BodyRecognitionOptions, _context: IgraContext) {
    const video = await createVideoResource(options);

    const bodyRecognition = new BodyRecognition(video, options);

    await bodyRecognition.init();

    return bodyRecognition;
  }
}
