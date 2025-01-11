import { igra, SketchSettings } from '@igrajs/core';
import '@igrajs/core/equations';

type Settings = SketchSettings;

const settings: Settings = {
  // ...d(GridSettings),
  name: 'NAME',
};

igra(settings, ({ dContext, audio }) => {
  return ({ dContext, width, height, d2 }) => {

  };
});
