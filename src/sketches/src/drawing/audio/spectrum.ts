import { AudioAnalyser } from '@sacredjs/audio-analysis/analyser';
import { applyStyle, Style } from '@sacredjs/frontend/style';
import { ColorParam, RGBA } from '@sacredjs/frontend/color';
import { DrawingContext } from '@sacredjs/frontend/context';

export function drawAudioSpectrum(
  { p }: DrawingContext,
  audioAnalyser: AudioAnalyser,
  width: number,
  height: number,
  style: Style,
  getFill: (freq: number, volume: number) => ColorParam = null,
  drawLabels = false,
  maxBarHeight = null,
) {
  maxBarHeight = maxBarHeight || height;

  applyStyle(p, style);

  const sliceWidth = width / audioAnalyser.frequency.list.length - 3;
  let x = 0;
  audioAnalyser.frequency.list.forEach((freq) => {
    const volume = audioAnalyser.frequency.volume[freq];
    const barHeight = volume * maxBarHeight;

    if (getFill) RGBA.resolve(getFill(freq, volume)).fill(p);
    p.rect(x, height - barHeight / 2, sliceWidth, barHeight);
    if (barHeight > 0 && drawLabels)
      p.text(`${freq}hz`, x, height - barHeight / 2);

    x += sliceWidth + 3;
  });
}
