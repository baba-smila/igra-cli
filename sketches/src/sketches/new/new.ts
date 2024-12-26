import { igra, SketchSettings } from '@sacredjs/frontend/sketch';
import '@sacredjs/frontend/equations';

type Settings = SketchSettings;

const settings: Settings = {
  // ...d(GridSettings),
  name: 'NAME',
};

igra(settings, ({ dContext, audio }) => {
  return ({ dContext, width, height, d2 }) => {

  };
});
