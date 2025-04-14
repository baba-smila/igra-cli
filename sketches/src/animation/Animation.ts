import { SketchContext } from '@igrajs/core';
import { Scene } from './Scene';
import { AnimationSettings } from './AnimationSettings';
import { AudioAnalyser } from '@igrajs/audio-analysis';
import { Vector } from '@igrajs/core/math/Vector';
import { RenderContext } from '@igrajs/core/types/class/RenderContext';

export class Animation {
  constructor(public settings: AnimationSettings) {
    this.baseUrl = `/assets/animation/${settings.name}`;
    this.scenes = settings.scenes.map(
      (scene, index) => new Scene(this, index, scene),
    );
  }

  scenes: Scene[];
  baseUrl: string;

  async init(context: SketchContext) {
    for (const scene of this.scenes) {
      await scene.init(context);
    }

    const duration = context.props.duration;
    let time = 0;
    let prevScene: Scene = this.scenes[this.scenes.length - 1];
    let defaultDuration: number;

    // Set the default duration of the scenes
    if (duration) defaultDuration = duration / this.scenes.length;

    for (let index = 0; index < this.scenes.length; index++) {
      const scene = this.scenes[index];

      if (!scene.duration) scene.duration = defaultDuration;

      // Set the duration of the scene
      // If the scene has a transition, offset the start time by half the duration of the transition
      // and the end time by half the duration of the transition of the previous scene
      scene.startTime =
        time - (scene.transition ? scene.transition.duration / 2 : 0);
      scene.endTime =
        time +
        scene.duration +
        (prevScene?.transition?.duration
          ? prevScene.transition.duration / 2
          : 0);
      time += scene.duration;
      prevScene = scene;

      // In case the scene had its own duration, set the default duration to the remaining time
      // divided by the number of scenes left
      defaultDuration = (duration - time) / (this.scenes.length - index - 1);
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

    this.visibleScenes(time).forEach((scene) => {
      scene.render(context, time, audio, pov);
    });
  }

  visibleScenes(time?: number) {
    return this.scenes.filter((scene) => scene.isVisible(time));
  }
}
