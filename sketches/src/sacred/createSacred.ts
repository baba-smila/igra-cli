import { BodyRecognition } from '@igrajs/body-recognition';
import { AudioAnalyser } from '@igrajs/audio-analysis';
import { Sacred } from './Sacred';
import { Vector } from '@igrajs/base/class';
import { random } from 'lodash';
import { Ctor } from '@igrajs/base/types.js';
import { SacredSettings } from './SacredSettings';

export function createSacred<T extends Sacred>(
  type: Ctor<T>,
  width: number,
  height: number,
  previous: Sacred[],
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

export function intervalCreateSacred<T extends Sacred>(
  type: Ctor<T>,
  width: number,
  height: number,
  sacreds: Sacred[],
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
