import { igra, SketchSettings } from '@core';
import '@core/art/equations';
import { AudioAnalysisPlugin } from '@igrajs/audio-analysis';
import { BodyRecognitionPlugin } from '@igrajs/body-recognition';

type Settings = SketchSettings;

const settings: Settings = {
  // ...d(GridSettings),
  name: 'NAME',
};

igra(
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
