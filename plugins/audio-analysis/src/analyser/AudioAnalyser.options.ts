export type AudioAnalyserOptions = {
  frequency?: boolean;
  waveform?: boolean;
  interval?: number;
  binCount?: number;
  smoothingTimeConstant?: number;
  minDecibel?: number;
  maxDecibel?: number;
  minFrequency?: number;
  maxFrequency?: number;
  contrastIntensity?: number;
  volumeAlgorithm?: 'amplitude' | 'average';
};

export const AudioAnalyserOptions: AudioAnalyserOptions = {
  frequency: true,
  waveform: true,
  interval: 50,
  binCount: 256,
  smoothingTimeConstant: 0.8,
  minDecibel: -100,
  maxDecibel: -30,
  minFrequency: 0,
  maxFrequency: 20000,
  contrastIntensity: 0,
  volumeAlgorithm: 'amplitude',
};
