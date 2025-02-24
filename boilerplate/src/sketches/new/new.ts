import { igra, SketchSettings } from '@core';
import '@core/art/equations';

type Settings = SketchSettings;

const settings: Settings = {
  // ...d(GridSettings),
  name: 'NAME',
};

igra(settings, ({ context, audio }) => {
  return ({ context, width, height, d2 }) => {};
});
