export type AudioAnalyserOptions = {
  deviceIndex?: number;
  frequency?: boolean;
  waveform?: boolean;
  interval?: number;
  fftSize?: number;
  mediaOptions?: MediaTrackConstraints;
  minDecibel?: number;
  maxDecibel?: number;
  sampleRate?: number;
  contrastIntensity?: number;
};

export const AudioAnalyserOptions: AudioAnalyserOptions = {
  deviceIndex: 1,
  frequency: true,
  waveform: true,
  interval: 10,
  fftSize: 4096,
  minDecibel: -100,
  maxDecibel: -30,
  sampleRate: 8000,
  contrastIntensity: 40,
  mediaOptions: {
    noiseSuppression: true,
  },
};
