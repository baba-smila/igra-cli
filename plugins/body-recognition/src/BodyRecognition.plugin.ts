import { BodyRecognition } from './BodyRecognition';
import { Plugin } from '@sacredjs/frontend/sketch/plugins';
import { SketchContext } from '@sacredjs/frontend/sketch/types';
import { BodyRecognitionOptions } from './BodyRecognition.types';
import { PaneBindings } from '@sacredjs/common/types';
import {
  createVideoResource,
  VideoResourceSource,
} from '@sacredjs/common/resources/video';
import { getDevices } from '@sacredjs/common/device';
import { TSBackend } from './TSRenderer';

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

  async createApi(options: BodyRecognitionOptions, _context: SketchContext) {
    const video = await createVideoResource(options);

    const bodyRecognition = new BodyRecognition(video, options);

    await bodyRecognition.init();

    return bodyRecognition;
  }
}
