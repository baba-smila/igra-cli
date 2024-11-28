import p5, { BEGIN_KIND } from 'p5';
import { AudioAnalyser } from '@sacredjs/audio-analysis/analyser';
import { applyStrokeStyle } from '@sacredjs/frontend/style';
import { StrokeStyle } from '@sacredjs/frontend/style';
import { DrawingContext } from '@sacredjs/frontend/context';

export function drawAudioWaveform(
  { p }: DrawingContext,
  audioAnalyser: AudioAnalyser,
  x: number,
  y: number,
  width: number,
  height: number,
  kind?: BEGIN_KIND,
  style: StrokeStyle = {
    color: 'White',
    weight: 2,
  },
) {
  const sliceWidth = width / audioAnalyser.waveformData.length;

  applyStrokeStyle(p, style);

  p.beginShape(kind ?? undefined);
  for (let i = 0; i < audioAnalyser.waveformData.length; i++) {
    const px = x + i * sliceWidth;
    const py = (audioAnalyser.waveformData[i] / 255.0) * height;
    p.vertex(px, py);
  }
  p.endShape();
}
