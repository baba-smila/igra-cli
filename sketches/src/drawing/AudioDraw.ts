import { AudioAnalyser } from '@igrajs/audio-analysis';
import { applyStyle, Style } from '@igrajs/core/art/style';
import { BEGIN_KIND } from 'p5';
import { applyStrokeStyle } from '@igrajs/core/art/style';
import { StrokeStyle } from '@igrajs/core/art/style';
import { RenderContext } from '@igrajs/core/types/class/RenderContext';

export class AudioDraw {
  waveform(
    context: RenderContext,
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
    const { p5: p } = context;
    const sliceWidth = width / audio.waveformData.length;

    applyStrokeStyle(context, style);

    p.beginShape(kind ?? (undefined as any));
    for (let i = 0; i < audio.waveformData.length; i++) {
      const px = x + i * sliceWidth;
      const py = (audio.waveformData[i] / 255.0) * height;
      p.vertex(px, py);
    }
    p.endShape();
  }

  static spectrum(
    context: RenderContext,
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
    const { p5: p } = context;
    const sliceWidth = width / audio.frequency.list.length;

    let spacing: number = 1;
    if (typeof style == 'object') {
      applyStyle(context, style);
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
        applyStyle(context, style);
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
