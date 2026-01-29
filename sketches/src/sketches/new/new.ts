import { sketch } from '@igrajs/core';
import '@igrajs/core/art/equations';
import { SketchSettings } from '@igrajs/core/types/sketch';
import { AudioAnalysisPlugin } from '@igrajs/audio';
import { BodyRecognitionPlugin } from '@igrajs/body';

type Settings = SketchSettings;

const settings: Settings = {
  // ...d(GridSettings),
  name: 'NAME',
};

sketch(
  settings,
  ({ context, audio, body }) => {
    return ({ context, width, height, d2 }) => {};
  },
  {
    plugins: {
      body: BodyRecognitionPlugin,
      audio: AudioAnalysisPlugin,
    },
  },
);
