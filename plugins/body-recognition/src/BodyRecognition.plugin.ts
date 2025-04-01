import { BodyRecognition } from './BodyRecognition.js';
import { SketchContext } from '@core/runtime/index.js';
import { BodyRecognitionOptions } from './BodyRecognition.options.js';
import {
  VideoResource,
  VideoResourceInstance,
} from '@core/resources/video/index.js';
import { TSBackend } from './TSRenderer.js';
import { Plugin } from '@core/internal/types/plugins/index.js';
import { SketchPaneBindings } from '@core/types/sketch/index.js';

export class BodyRecognitionPlugin
  implements Plugin<BodyRecognition, BodyRecognitionOptions>
{
  name = 'body-recognition';
  resourceType = VideoResource;

  options: BodyRecognitionOptions;
  defaults = BodyRecognitionOptions;
  bindings: SketchPaneBindings<BodyRecognitionOptions> = {
    resource: {
      options: null,
    },
    backend: {
      options: TSBackend.toObject(),
    },
  };

  async initialize(context: SketchContext) {
    this.bindings.resource.options = context.runtime
      .getResourceNames(VideoResource)
      .toObject();
  }

  async createInstance(context: SketchContext) {
    const video = context.runtime.getResourceInstance<VideoResourceInstance>(
      VideoResource,
      this.options.resource,
    );

    const bodyRecognition = new BodyRecognition(video, this.options);

    await bodyRecognition.init();

    return bodyRecognition;
  }
}
