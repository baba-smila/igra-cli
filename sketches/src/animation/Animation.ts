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
    await this.loadResources(context);

    let time = 0;
    for (const scene of this.scenes) {
      if (scene.duration) {
        scene.startTime = time - scene.transition?.duration || 0;
        scene.endTime = time + scene.duration;
        time += scene.duration;
      }
    }
  }

  private async loadResources(context: SketchContext) {
    for (const scene of this.scenes) {
      await scene.createResources(context);
    }
  }

  render(
    context: RenderContext,
    time: number,
    audio?: AudioAnalyser,
    pov?: Vector,
  ) {
    const scenes = this.scenes.filter((scene) => scene.isActive(time));
    const scene = scenes[scenes.length - 1];

    scene.start();

    if (!scene) return;

    scene.render(context, time, audio, pov);
  }
}
