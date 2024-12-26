import { igra, SketchSettings } from '@sacredjs/frontend/sketch';
import '@sacredjs/frontend/equations';
import { AudioAnalysisPlugin } from '@sacredjs/audio-analysis';
import { PluginSettings } from '@sacredjs/frontend/sketch/plugins';

type Settings = SketchSettings & PluginSettings<{ audio: AudioAnalysisPlugin }>;

const settings: Settings = {
  name: 'Vector',
  audio: {
    source: 'file',
    file: 'assets/audio/time.mp3',
  },
};

igra(settings, ({ dContext, audio }) => {
  return ({ dContext, width, height, d2 }) => {};
});
