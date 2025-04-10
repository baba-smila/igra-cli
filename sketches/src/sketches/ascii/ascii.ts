import { BodyDrawing, BodyDrawingOptions } from '@/drawing/BodyDrawing';
import { compose, Composition } from '@igrajs/core/art/composition';
import { BodyRecognitionPlugin } from '@igrajs/body-recognition';
import '@igrajs/core/art/equations';
import { mapRange } from '@tweakpane/core';
import { SketchSettings } from '@igrajs/core/types/sketch';
import { sketch } from '@igrajs/core/runtime';
import { SketchProps } from '@igrajs/core/runtime/types';
import { VideoResource } from '@igrajs/core/resources';

type Settings = SketchSettings<{ body: BodyRecognitionPlugin }> & {
  drawBody?: BodyDrawingOptions;
  composition?: Composition;
  ascii: {
    fontColor: string;
    fontSize: number;
    density: number;
    fontFamily: string;
  };
};

const settings: Settings = {
  name: 'Beauty',
  background: null,
  animation: {
    fps: 10,
  },
  ascii: {
    fontColor: '#ffffff',
    fontSize: 10,
    density: 15,
    fontFamily: 'Courier New',
  },
  drawBody: {
    style: 'simple',
    enable: true,
  },
  plugins: {
    body: {
      enable: true,
      segmentation: {
        enable: true,
        render: true,
        mask: true,
        style: {
          foreground: 'rgba(255, 255, 255, 1)',
          background: 'rgba(0, 0, 0, 170)',
        },
      },
    },
  },
};

const chars = '_______.:!/r(l1Z4H9W8$@';
// const chars =
//   "`.-':_,^=;><+!rc*/z?sLTv)J7(|Fi{C}fI31tlu[neoZ5Yxjya]2ESwqkP6h9d4VpOGbUAKXHm8RD#$Bg0MNWQ%&@";
// const chars =
//   "`.-':_,^=;<+!rc*/z?sTv7(|Fi{C}fI31tu[neoZ5xjya]2EwqkP6h94VpOGbUKXHm8R#$Bg0NW%&@";
sketch(
  settings,
  (props) => {
    const { context, width, height, body } = props;
    let bodyDrawing = new BodyDrawing(context, body, settings?.drawBody);

    return (props) => {
      const { context, d2, p, time } = props;
      if (time % 5 < 0.1) d2.clearRect(0, 0, width, height);

      compose(
        context,
        settings?.composition,
        () => bodyDrawing?.draw(0, 0, width, height),
        () => ascii(props),
      );

      // ascii(props);
    };
  },
  {
    plugins: {
      body: BodyRecognitionPlugin,
    },
    resources: {
      video: VideoResource,
    },
  },
);
function ascii(props: SketchProps<Settings>) {
  const { d2, width, height } = props;
  const { density } = settings.ascii;

  const pixels = d2.getImageData(0, 0, width, height).data;

  for (let x = 0; x < width; x += density) {
    for (let y = 0; y < height; y += density) {
      const pixelIndex = (x + y * width) * 4;
      const r = pixels[pixelIndex + 0];
      const g = pixels[pixelIndex + 1];
      const b = pixels[pixelIndex + 2];
      const avg = (r + g + b) / 3;
      const charIndex = Math.floor(mapRange(r, 0, 255, 0, chars.length - 1));
      const char = chars.charAt(charIndex);

      if (avg == 0) continue;
      // Draw an ascii character at the correct location
      d2.fillStyle = settings.ascii.fontColor;
      d2.font = `${settings.ascii.fontSize}px ${settings.ascii.fontFamily}`;
      d2.fillText(char, x, y);
    }
  }
}
