import { RenderContext } from '@igrajs/core/types/class/RenderContext.js';
import { AudioAnalyser, AudioAnalyserMetricsKeys } from './analyser/AudioAnalyser.js';
import { Angle, mapRange } from '@igrajs/core/math/index.js';

export type AudioResponse = {
  enable?: boolean;
  by?: AudioAnalyserMetricsKeys;
  invert?: boolean;
  scale?: number;
  rotate?: number;
  translateX?: number;
  translateY?: number;
  opacity?: number;
};

export function applyAudioResponse(
  context: RenderContext,
  audio: AudioAnalyser,
  options: AudioResponse,
) {
  if (!options?.enable || !audio) return null;

  const { d2 } = context;
  const { by, invert, scale, rotate, opacity, translateX, translateY } = options;

  let value = Number(audio.metrics[by]);

  if (!Number.isFinite(value)) return null;

  if (invert) value = 1 - value;

  if (scale) d2.scale(1 + (value * scale) / 10, 1 + (value * scale) / 10);
  if (rotate) d2.rotate(Angle.degToRad(mapRange(value, 0, 1, -10, 10) * rotate));
  if (opacity) d2.globalAlpha = 1 - value * opacity;
  if (translateX || translateY)
    d2.translate(translateX ? value * translateX : 0, translateY ? value * translateY : 0);
}
