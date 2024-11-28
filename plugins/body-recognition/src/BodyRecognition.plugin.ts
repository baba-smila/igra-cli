import { BodyRecognition } from './BodyRecognition';
import { Plugin } from '@sacredjs/frontend/sketch/plugins';
import {
  Props,
  SketchContext,
  SketchResources,
} from '@sacredjs/frontend/sketch/types';
import { BodyRecognitionOptions } from './BodyRecognition.options';

export class BodyRecognitionPlugin
  implements Plugin<BodyRecognition, BodyRecognitionOptions>
{
  async createApi(
    options: BodyRecognitionOptions,
    { resources }: SketchContext,
  ) {
    const bodyRecognition = new BodyRecognition(resources?.video, options);

    await bodyRecognition.init();

    return bodyRecognition;
  }
}
