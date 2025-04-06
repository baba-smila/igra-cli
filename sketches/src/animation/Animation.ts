import { SketchContext } from '@core';
import { AnimationScene } from './AnimationScene';
import { AnimationSettings } from './AnimationSettings';

export class Animation {
  constructor(public settings: AnimationSettings) {
    this.baseUrl = `/assets/animation/${settings.name}`;
    this.scenes = settings.scenes.map(
      (scene) => new AnimationScene(this, scene),
    );
  }

  scenes: AnimationScene[];
  baseUrl: string;

  async loadResources(context: SketchContext) {
    for (const scene of this.scenes) {
      await scene.createResources(context);
    }
  }

  currentScene(time: number) {
    const showScenes = this.scenes.filter((scene) => scene.shouldShow(time));

    return showScenes[showScenes.length - 1];
  }
}
