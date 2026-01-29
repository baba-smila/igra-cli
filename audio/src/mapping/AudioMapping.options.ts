export type AudioMappingMode = 'frequency' | 'waveform';
export const AudioMappingMode: AudioMappingMode[] = ['frequency', 'waveform'];
export type AudioMappingStrategy = 'normal' | 'group' | 'shuffle';
export const AudioMappingStrategy: AudioMappingStrategy[] = [
  'normal',
  'group',
  'shuffle',
];

export type AudioMappingOptions = {
  strategy?: AudioMappingStrategy;
  mode?: AudioMappingMode;
  reverse?: boolean;
  reverseGroups?: boolean;
  groupProperty?: string;
  firstFrequencyOnly?: boolean;
};

export const AudioMappingOptions: AudioMappingOptions = {
  strategy: 'normal',
  mode: 'frequency',
  reverse: false,
  reverseGroups: false,
  groupProperty: 'index',
  firstFrequencyOnly: true,
};
