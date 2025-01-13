import { BodyRecognition } from './BodyRecognition';
import { Plugin } from '@igrajs/core';
import { IgraContext } from '@igrajs/core/run/types';
import { BodyRecognitionOptions } from './BodyRecognition.types';
import { PaneBindings } from '@igrajs/common/types';
import {
  createVideoResource,
  VideoResourceSource,
} from '@igrajs/common/resources/video';
import { getDevices } from '@igrajs/common/device';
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

  async createApi(options: BodyRecognitionOptions, _context: IgraContext) {
    const video = await createVideoResource(options);

    const bodyRecognition = new BodyRecognition(video, options);

    await bodyRecognition.init();

    return bodyRecognition;
  }
}
