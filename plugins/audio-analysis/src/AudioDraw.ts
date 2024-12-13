import { AudioAnalyser } from './analyser';
import { applyStyle, Style } from '@sacredjs/frontend/style';
import { DrawingContext } from '@sacredjs/frontend/dContext';
import { BEGIN_KIND } from 'p5';
import { applyStrokeStyle } from '@sacredjs/frontend/style';
import { StrokeStyle } from '@sacredjs/frontend/style';

export class AudioDraw {
  waveform(
    dContext: DrawingContext,
    audio: AudioAnalyser,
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
    const { p } = dContext;
    const sliceWidth = width / audio.waveformData.length;

    applyStrokeStyle(dContext, style);

    p.beginShape(kind ?? undefined);
    for (let i = 0; i < audio.waveformData.length; i++) {
      const px = x + i * sliceWidth;
      const py = (audio.waveformData[i] / 255.0) * height;
      p.vertex(px, py);
    }
    p.endShape();
  }

  static spectrum(
    dContext: DrawingContext,
    audio: AudioAnalyser,
    width: number,
    height: number,
    style:
      | AudioSpectrumStyle
      | ((freq: number, volume: number) => AudioSpectrumStyle) = {
      enable: true,
      color: 'White',
      stroke: {
        enable: true,
        color: 'Black',
        weight: 1,
      },
      spacing: 1,
    },
    drawLabels = false,
    maxHeight = null,
  ) {
    maxHeight = maxHeight || height;
    const { p } = dContext;
    const sliceWidth = width / audio.frequency.list.length;

    let spacing: number = 1;
    if (typeof style == 'object') {
      applyStyle(dContext, style);
      spacing = style.spacing;
    }

    const styleFn = typeof style == 'function' ? style : null;
    let x = 0;

    for (let freq of audio.frequency.list) {
      const volume = audio.frequency.volume[freq];
      const barHeight = volume * maxHeight;

      if (styleFn) {
        const style = styleFn(freq, volume);
        spacing = style.spacing ?? spacing;
        applyStyle(dContext, style);
      }

      p.rect(x, height - barHeight, sliceWidth - spacing, barHeight);

      if (barHeight > 0 && drawLabels)
        p.text(`${freq}hz`, x, height - barHeight);

      x += sliceWidth + spacing;
    }
  }
}

export type AudioSpectrumStyle = Style & {
  spacing?: number;
};
