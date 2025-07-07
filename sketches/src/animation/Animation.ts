import { SketchContext } from '@igrajs/core';
import { Scene } from './Scene';
import { AnimationOptions } from './Animation.types';
import { AudioAnalyser } from '@igrajs/audio-analysis';
import { Vector } from '@igrajs/core/math/Vector';
import { RenderContext } from '@igrajs/core/types/class/RenderContext';
import { RGBA } from '@igrajs/core/art/style';
import { defaults } from '@igrajs/core/defaults';

export class Animation {
  constructor(public options: AnimationOptions) {
    defaults(options, AnimationOptions);

    this.baseUrl = this.options.baseUrl;
    this.scenes = options.scenes.map(
      (scene, index) => new Scene(this, index, scene),
    );
    this.background = RGBA.resolve(options.background);
  }

  background: RGBA;
  duration: number;
  scenes: Scene[];
  baseUrl: string;

  async init(context: SketchContext) {
    const waitAll = this.scenes.map((scene) => scene.init(context));

    await Promise.all(waitAll);

    this.duration =
      context.props.duration == Infinity ? null : context.props.duration;
    let time = 0;
    let defaultDuration: number;

    const scenesWithDuration = this.scenes.filter(
      (scene) => scene.options.duration,
    );
    const usedDuration = scenesWithDuration.reduce(
      (acc, scene) => acc + scene.options.duration,
      0,
    );
    // Set the default duration of the scenes
    if (this.duration)
      defaultDuration =
        (this.duration - usedDuration) /
        (this.scenes.length - scenesWithDuration.length);

    for (let index = 0; index < this.scenes.length; index++) {
      const scene = this.scenes[index];

      let duration = scene.options.duration;
      if (!duration && defaultDuration) duration = defaultDuration;

      if (!duration) continue;

      scene.startTime = time;
      scene.endTime = time + duration;
      scene.duration = duration;
      time += duration;
    }
  }

  sceneControl(time?: number) {
    for (const scene of this.scenes) {
      if (scene.isVisible(time)) scene.start();
      else scene.stop();
    }
  }

  render(
    context: RenderContext,
    time: number,
    audio?: AudioAnalyser,
    pov?: Vector,
  ) {
    this.sceneControl(time);

    const currentScene = this.getCurrentScene(time);
    currentScene.render(context, time, audio, pov);
    currentScene.nextScene?.render(context, time, audio, pov);
  }

  getCurrentScene(time?: number) {
    return this.scenes.find(
      (scene) =>
        (!scene.startTime && !scene.endTime) ||
        (time >= scene.startTime && time <= scene.endTime),
    );
  }
}
