import { sketch } from '@sacredjs/frontend/sketch';
import { createSacred } from 'sacred/createSacred';
import { BodyDrawing } from 'drawing/BodyDrawing';
import { compose } from '@sacredjs/frontend/composition';
import { onKeyUp } from '@sacredjs/frontend/dom';
import { SacredPlugins, SacredSettings } from './SacredSettings';
import { getSacredType } from './registry';
import { AudioAnalysisPlugin } from '@sacredjs/audio-analysis';
import { BodyRecognitionPlugin } from '@sacredjs/body-recognition';
import { SacredBase } from './SacredBase';
import { bindings } from 'config/bindings';
import { ignore } from 'config/ignore';

export function runSacred(settings: SacredSettings) {
  let sacreds: SacredBase[] = [];
  let bodyDrawing: BodyDrawing;

  sketch(
    settings,
    {
      init: async ({ context, width, height, audio, body }, change) => {
        if (settings.sacred.drawBody) {
          if (!change || change.affected('body'))
            bodyDrawing = new BodyDrawing(
              context,
              body,
              settings.sacred.drawBody,
            );
        }

        if (!change || change.affected('sacred', 'audio', 'body')) {
          sacreds = createSacred(
            getSacredType(settings.sacred.type),
            width,
            height,
            sacreds,
            settings,
            audio,
            body,
          );
        }
      },
      events: ({ width, height, audio, body }) => {
        onKeyUp('c', () => {
          sacreds = createSacred(
            getSacredType(settings.sacred.type),
            width,
            height,
            sacreds,
            settings,
            audio,
            body,
          );
        });
      },
      render: ({ width, height, context }) => {
        const { d2: actual, p } = context;
        p.clear();

        actual.save();

        bodyDrawing.draw(0, 0, width, height, 'before');

        compose(actual, settings.sacred.composition, 'before');

        sacreds.forEach((flower) => {
          p.translate(width / 2, height / 2);
          flower.draw(context);
        });

        compose(actual, settings.sacred.composition, 'after');

        bodyDrawing.draw(0, 0, width, height, 'after');

        actual.restore();

        // mouth.draw(width / 2, height / 2);
      },
    },
    {
      body: BodyRecognitionPlugin,
      audio: AudioAnalysisPlugin,
    } as SacredPlugins,
    {
      hidden: true,
      bindings: {
        ...bindings,
        sacred: { expanded: true, inherit: true },
      },
      ignore,
      subPanes: {
        sacred: {
          hidden: true,
          include: ['sacred.equations'],
        },
      },
    },
  );
}
