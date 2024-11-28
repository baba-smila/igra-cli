import { AudioAnalyser } from '@sacredjs/audio-analysis';
import { DrawingContext } from '@sacredjs/frontend/context';

export function drawAudioLevels(
  { p }: DrawingContext,
  audioAnalyser: AudioAnalyser,
  x = 50,
  y = 50,
) {
  p.textSize(18);
  p.text(
    `
      VOL: ${(audioAnalyser.volume * 100).toFixed()}
      VLOW: ${(audioAnalyser.regions.veryLow * 100).toFixed()}
      LOW: ${(audioAnalyser.regions.low * 100).toFixed()}
      LMID: ${(audioAnalyser.regions.lowMiddle * 100).toFixed()}
      HMID: ${(audioAnalyser.regions.highMiddle * 100).toFixed()}
      HI: ${(audioAnalyser.regions.high * 100).toFixed()}
      VHI: ${(audioAnalyser.regions.veryHigh * 100).toFixed()}`,
    x,
    y,
  );
}
