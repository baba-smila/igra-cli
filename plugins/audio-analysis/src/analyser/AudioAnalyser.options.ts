export type AudioAnalyserOptions = {
  frequency?: boolean;
  waveform?: boolean;
  interval?: number;
  binCount?: number;
  minDecibel?: number;
  maxDecibel?: number;
  contrastIntensity?: number;
};

export const AudioAnalyserOptions: AudioAnalyserOptions = {
  frequency: true,
  waveform: true,
  interval: 50,
  binCount: 256,
  minDecibel: -100,
  maxDecibel: -30,
  // contrastIntensity: 40,
};
