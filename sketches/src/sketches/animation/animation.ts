import { Animation } from '@/animation/Animation';
import { AnimationSettings } from '@/animation/AnimationSettings';
import { sketch } from '@core';
import { RGBA } from '@core/art/style';
import { defaults } from '@core/defaults';
import { AudioResource, VideoResource } from '@core/resources';
import { AudioAnalysisPlugin } from '@igrajs/audio-analysis';
import { BodyRecognitionPlugin } from '@igrajs/body-recognition';

const settings: AnimationSettings = {
  name: 'First',
  background: '#000000',
  pov: {
    enable: true,
    power: 5,
    cursor: {
      render: true,
      size: 5,
      color: 'white',
    },
  },
  beat: {
    render: true,
    color: 'rgba(255, 255, 255, 0.5)',
  },
  resources: {
    camera: {},
    audio: {
      source: 'file',
      url: '/assets/audio/time.mp3',
    },
  },
  plugins: {
    body: {
      pov: {
        lerp: 0.3,
        relativeToCenter: true,
      },
      poseDetection: {
        enable: true,
      },
    },
  },
  scenes: [
    {
      name: 'Deer',
      pov: true,
      layers: [
        {
          // Layer 0
          name: 'Stars',
          audioResponse: {
            enable: true,
            by: 'quarter',
            scale: 1,
          },
        },
        {
          // Layer 1
          name: 'Blurry moving buildings',
        },
        {
          // Layer 2
          name: 'Deer',
          scale: 0.5,
          standalone: true,
          position: 'center',
          videoOptions: {
            playbackRate: 10,
          },
        },
        {
          // Layer 3
          name: 'Moving buildings',
        },
      ],
    },
  ],
};

defaults(settings, AnimationSettings);
sketch(
  settings,
  async ({ sketchContext, width, height, center }) => {
    const { pov: povSettings, beat } = settings;
    const animation = new Animation(settings);
    const povColor = povSettings?.cursor?.render
      ? RGBA.resolve(povSettings.cursor?.color)?.string
      : null;
    const beatColor = beat?.render ? RGBA.resolve(beat?.color)?.string : null;

    await animation.loadResources(sketchContext);

    return ({ context, d2, time, body, audio }) => {
      const pov = body.pov(width, height);
      const scene = animation.currentScene(time);
      scene.start();

      if (!scene) return;

      for (const layer of scene.layers) layer.render(context, audio, pov);

      if (povSettings?.cursor?.render) {
        d2.save();
        d2.translate(center.x, center.y);
        d2.translate(pov.x, pov.y);
        d2.fillStyle = povColor;
        d2.beginPath();
        d2.arc(0, 0, povSettings.cursor.size, 0, Math.PI * 2);
        d2.fill();
        d2.restore();
      }

      if (beat?.render) {
        d2.fillStyle = beatColor;
        if (audio.metrics.half) d2.fillRect(20, 20, beat.size, beat.size);
        if (audio.metrics.whole) d2.fillRect(70, 20, beat.size, beat.size);
      }
    };
  },
  {
    resources: {
      camera: VideoResource,
      audio: AudioResource,
    },
    plugins: {
      body: BodyRecognitionPlugin,
      audio: AudioAnalysisPlugin,
    },
  },
);
