import { SketchContext } from '@igrajs/core';
import { Scene } from './Scene';
import { AnimationSettings } from './AnimationSettings';
import { AudioAnalyser } from '@igrajs/audio-analysis';
import { Vector } from '@igrajs/core/math/Vector';
import { RenderContext } from '@igrajs/core/types/class/RenderContext';
import { RGBA } from '@igrajs/core/art/style';

export class Animation {
  constructor(public settings: AnimationSettings) {
    this.baseUrl = `/assets/animation/${settings.name}`;
    this.scenes = settings.scenes.map(
      (scene, index) => new Scene(this, index, scene),
    );
    this.background = RGBA.resolve(settings.background);
  }

  background: RGBA;
  duration: number;
  scenes: Scene[];
  baseUrl: string;

  async init(context: SketchContext) {
    for (const scene of this.scenes) {
      await scene.init(context);
    }

    this.duration = context.props.duration;
    let time = 0;
    let prevScene: Scene = this.scenes[this.scenes.length - 1];
    let defaultDuration: number;

    // Set the default duration of the scenes
    if (this.duration) defaultDuration = this.duration / this.scenes.length;

    for (let index = 0; index < this.scenes.length; index++) {
      const scene = this.scenes[index];

      if (!scene.duration && defaultDuration) scene.duration = defaultDuration;

      scene.times = {
        start: time,
        end: time + scene.duration,
      };
      time += scene.duration;
      prevScene = scene;

      // In case the scene had its own duration, set the default duration to the remaining time
      // divided by the number of scenes left
      if (this.duration)
        defaultDuration =
          (this.duration - time) / (this.scenes.length - index - 1);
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
    this.currentScene(time).render(context, time, audio, pov);
    this.nextScene(time).render(context, time, audio, pov);
  }

  currentScene(time?: number) {
    return this.scenes.find(
      (scene) => time >= scene.times.start && time <= scene.times.end,
    );
  }

  nextScene(time?: number) {
    const currentScene = this.currentScene(time);
    if (!currentScene) return;

    const index = this.scenes.indexOf(currentScene);
    return this.scenes[index + 1] || this.scenes[0];
  }

  previousScene(time?: number) {
    const currentScene = this.currentScene(time);
    if (!currentScene) return;

    const index = this.scenes.indexOf(currentScene);
    return this.scenes[index - 1] || this.scenes[this.scenes.length - 1];
  }
}
