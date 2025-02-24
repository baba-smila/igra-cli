import { BodyDrawing, BodyDrawingOptions } from '@/drawing/BodyDrawing';
import { compose, Composition } from '@core/art/composition';
import { BodyRecognitionPlugin } from '@igrajs/body-recognition';
import { d, igra, SketchSettings } from '@core';
import '@core/art/equations';

type Settings = SketchSettings<{ body: BodyRecognitionPlugin }> & {
  drawBody?: BodyDrawingOptions;
  composition?: Composition;
};

const settings: Settings = {
  name: 'Fading',
  drawBody: d(BodyDrawingOptions),
  composition: d(Composition),
  body: {
    enable: true,
    segmentation: {
      enable: true,
      render: true,
      mask: true,
      style: {
        foreground: 'rgba(255, 255, 242, 1)',
        background: 'rgba(0, 0, 0, 170)',
      },
    },
  },
};

igra(
  settings,
  ({ context, body }) => {
    let bodyDrawing = new BodyDrawing(context, body, settings.drawBody);

    return ({ context, width, height, d2 }) => {
      compose(
        context,
        settings.composition,
        () => {},
        () => bodyDrawing?.draw(0, 0, width, height),
      );
    };
  },
  {
    plugins: {
      body: BodyRecognitionPlugin,
    },
  },
);
