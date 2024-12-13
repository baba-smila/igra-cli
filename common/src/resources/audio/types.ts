export type AudioResourceSource = 'microphone' | 'system' | 'file';
export const AudioResourceSource: AudioResourceSource[] = [
  'microphone',
  'system',
  'file',
];

export type AudioResourceOptions = {
  enable?: boolean;
  source?: AudioResourceSource;
  device?: number;
  file?: string;
  options?: {
    autoGainControl?: boolean;
    echoCancellation?: boolean;
    noiseSuppression?: boolean;
    sampleRate?: number;
    sampleSize?: number;
    latencyHint?: AudioContextLatencyCategory;
  };
};

export const AudioResourceOptions: AudioResourceOptions = {
  enable: true,
  source: 'microphone',
  device: 0,
  file: '',
  options: {
    autoGainControl: true,
    echoCancellation: true,
    noiseSuppression: true,
    sampleRate: 8192,
    sampleSize: 16,
    latencyHint: 'balanced',
  },
};

export type AudioResource = {
  stream: MediaStream;
  dispose: () => void;
  context: AudioContext;
};
