import { AudioAnalyser } from '@sacredjs/audio-analysis';
import { DrawingContext } from '@sacredjs/frontend/dContext';
import _ from 'lodash';
import { applyStrokeStyle } from '@sacredjs/frontend/style';
import { math } from 'canvas-sketch-util';

export class Mouth {
  lipSpread: number = 0; // Width of the mouth
  jawDrop: number = 0; // Openness of the mouth
  lipRoundness: number = 0; // Roundedness of the lips
  lipCompression: number = 0; // Tightness for sibilants
  lipCurl: number = 0; // Curvature for expressive sounds
  smoothnessFactor: number = 0.8; // Controls smooth transitions

  constructor(dContext: DrawingContext, audioAnalyser: AudioAnalyser) {
    this.audioAnalyser = audioAnalyser;
    this.dContext = dContext;

    this.audioAnalyser?.onUpdated.subscribe(() => {
      this.updateMouth();
    });
  }

  private audioAnalyser: AudioAnalyser;
  private dContext: DrawingContext;

  // Method to process frequency data into mouth movements
  public updateMouth(): void {
    const lowFreqIndex = this.audioAnalyser.frequency.list.findIndex(
      (f) => f >= 300,
    );
    const midFreqIndex = this.audioAnalyser.frequency.list.findIndex(
      (f) => f >= 1500,
    );
    const highFreqIndex = this.audioAnalyser.frequency.list.findIndex(
      (f) => f >= 3900,
    );

    // Calculate averages of specific frequency bands
    const lowFreq = _.mean(
      this.audioAnalyser.frequency.data.slice(0, lowFreqIndex),
    ); // Low frequencies (0-300Hz)
    const midFreq = _.mean(
      this.audioAnalyser.frequency.data.slice(lowFreqIndex, midFreqIndex),
    ); // Mid frequencies (300-1500Hz)
    const highFreq = _.mean(
      this.audioAnalyser.frequency.data.slice(midFreqIndex, highFreqIndex),
    ); // High frequencies (1500-4000Hz)

    // Smooth transitions for natural mouth movement using a simple easing
    this.jawDrop = math.mapRange(lowFreq, 0, 1, 20, 80);
    this.lipSpread = math.mapRange(midFreq, 0, 1, 40, 120);
    this.lipRoundness = math.mapRange(midFreq, 0, 1, 0, 30);
    this.lipCompression = math.mapRange(highFreq, 0, 1, 0, 20);
    this.lipCurl = math.mapRange(highFreq, 0, 1, -10, 10);
  }

  // Draw the mouth using bezier curves for complex and smooth shapes
  public draw(x: number, y: number): void {
    const p = this.dContext.p;

    p.push();

    applyStrokeStyle(this.dContext, {
      color: 'black',
      weight: 10,
    });

    const halfSpread = this.lipSpread / 2;
    const upperLipY = y - this.jawDrop / 2;
    const lowerLipY = y + this.jawDrop / 2;

    // Upper lip
    p.beginShape();
    p.vertex(x - halfSpread, upperLipY);
    p.bezierVertex(
      x - halfSpread / 2,
      upperLipY - this.lipRoundness,
      x + halfSpread / 2,
      upperLipY - this.lipRoundness,
      x + halfSpread,
      upperLipY,
    );
    p.endShape();

    // Lower lip
    p.beginShape();
    p.vertex(x - halfSpread, lowerLipY);
    p.bezierVertex(
      x - halfSpread / 2,
      lowerLipY + this.lipRoundness,
      x + halfSpread / 2,
      lowerLipY + this.lipRoundness,
      x + halfSpread,
      lowerLipY,
    );
    p.endShape();

    p.pop();
  }
}
