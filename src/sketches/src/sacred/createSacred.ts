import { BodyRecognition } from '@sacredjs/body-recognition';
import { AudioAnalyser } from '@sacredjs/audio-analysis/analyser';
import { SacredBase } from './SacredBase';
import { Vector } from '@sacredjs/common/class/Vector';
import { random } from 'lodash';
import { Ctor } from '@sacredjs/common/types';
import { SacredSettings } from './SacredSettings';

export function createSacred<T extends SacredBase>(
  type: Ctor<T>,
  width: number,
  height: number,
  previous: SacredBase[],
  settings: SacredSettings,
  audioAnalyser: AudioAnalyser,
  bodyRecognition: BodyRecognition,
) {
  const newSacreds = [];

  for (let i = 0; i < settings.sacred.amount; i++) {
    const sacred = new type(
      i == 0
        ? 'center'
        : new Vector(random(50, width - 50), random(50, height - 50)),
    );

    sacred.init(settings.sacred, audioAnalyser, bodyRecognition, previous[i]);

    newSacreds.push(sacred);
  }

  console.dir(newSacreds);

  return newSacreds;
}

export function intervalCreateSacred<T extends SacredBase>(
  type: Ctor<T>,
  width: number,
  height: number,
  sacreds: SacredBase[],
  settings: SacredSettings,
  audioAnalyser: AudioAnalyser,
  bodyRecognition: BodyRecognition,
) {
  setInterval(
    () =>
      createSacred(
        type,
        width,
        height,
        sacreds,
        settings,
        audioAnalyser,
        bodyRecognition,
      ),
    1000,
  );
}
