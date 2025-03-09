import { BodyRecognition } from './BodyRecognition.js';
import { SketchContext } from '@core/runtime/index.js';
import { BodyRecognitionOptions } from './BodyRecognition.types.js';
import { VideoResourceInstance } from '@core/resources/video/index.js';
import { TSBackend } from './TSRenderer.js';
import { Plugin } from '@core/internal/plugins/index.js';
import { SketchPaneBindings } from '@core/types/sketch/index.js';

export class BodyRecognitionPlugin
  implements Plugin<BodyRecognition, BodyRecognitionOptions>
{
  resourceType = 'video';
  defaults: BodyRecognitionOptions = BodyRecognitionOptions;
  bindings: SketchPaneBindings<BodyRecognitionOptions> = {
    resource: {
      options: null,
    },
    backend: {
      options: TSBackend.toObject(),
    },
  };

  async loadBindings(context: SketchContext) {
    this.bindings.resource.options = context
      .getResourceNames('video')
      .toObject();
  }

  async createApi(options: BodyRecognitionOptions, context: SketchContext) {
    const video = context.getResourceInstance<VideoResourceInstance>(
      'video',
      options.resource,
    );

    if (!video)
      throw new Error(
        'You must define at least one video resource to use the body recognition plugin.',
      );

    options.resource ??= video.name;

    const bodyRecognition = new BodyRecognition(video, options);

    await bodyRecognition.init();

    return bodyRecognition;
  }
}
