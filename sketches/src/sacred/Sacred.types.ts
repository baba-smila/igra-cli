import { Angle } from '@sacredjs/common/class';
import { StrokeStyle, Style } from '@sacredjs/frontend/style';
import { Shape } from '@sacredjs/frontend/shape';
import { DrawEquations } from '@sacredjs/frontend/equations/drawEquations';
import { EquationString } from '@sacredjs/frontend/equations';
import { AudioMappingOptions } from '@sacredjs/audio-analysis/mapping';
import d from '@sacredjs/common/defaults';

//#region SacredAudioEffectOptions
export type SacredAudioEffectOptions = AudioMappingOptions & {
  enable?: boolean;
  offset?: {
    min?: number;
    max?: number;
  };
};

export const SacredAudioEffectOptions: SacredAudioEffectOptions = d(
  AudioMappingOptions,
  {
    enable: true,
    offset: {
      min: -50,
      max: 50,
    },
  },
);
//#endregion

//#region SacredLineOptions
export type SacredLineOptions = {
  enable?: boolean;
  strategy?: 'all' | 'node' | 'circle';
  neighbours?:
    | boolean
    | 'alternate'
    | 'zip'
    | 'alternate-invert'
    | 'zip-invert';
  alternate?: boolean | 'invert';
  bothWays?: boolean;
  zero?: boolean;
  forceCloseNeighbours?: boolean;
  externalCircles?: {
    amount?: number;
    offset?: number;
    style?: StrokeStyle;
  };
  style?: StrokeStyle;
  vertex?: 'normal' | 'curved';
  baseOffset?: EquationString;
};

export const SacredLineOptions: SacredLineOptions = {
  enable: false,
  strategy: 'circle',
  neighbours: 'alternate',
  alternate: true,
  bothWays: true,
  zero: true,
  vertex: 'curved',
  baseOffset: 'radius',
  forceCloseNeighbours: false,
  externalCircles: {
    amount: 0,
    offset: 15,
    style: d(StrokeStyle, {
      weight: 2,
      opacity: 0.3,
      color: 'White',
      indexedOpacity: { enable: true },
    }),
  },
  style: d(StrokeStyle, {
    weight: 2,
    opacity: 0.3,
    color: 'White',
    indexedOpacity: { enable: true },
  }),
};
//#endregion

//#region Sacred equations
export interface SacredEquations {
  parent: DrawEquations;
  motherPetal: DrawEquations;
  petal: DrawEquations;
}

export const SacredEquations: SacredEquations = {
  petal: d(DrawEquations, {
    radius: 'radius + (radius * volume)',
    opacity: 'opacity + (opacity * volume) /3 ',
    offset: 'radius * audio.lowMiddle * 10',
    rotate: 'audio.lowMiddle * 180',
    base: {
      offset: 'radius',
    },
  }),
  parent: d(DrawEquations, {
    // rotate:
    //   'audio.lowMiddle * 45 + audio.highMiddle * -45 + audio.low * -45 + audio.high * 45',
  }),
  motherPetal: d(DrawEquations, {
    opacity: 'opacity + opacity * audio.highMiddle',
  }),
};
//#endregion

//#region SacredPetalOptions
export type SacredPetalOptions = {
  enable?: boolean;
  circles?: number;
  nodes?: number;
  radius?: number;
  shape?: Shape;
  style?: Style<'circle' | 'node'>;
  angle?: number | Angle;
  effects?: {
    offset?: number | 'Spread' | 'Bend' | 'Wave';
    audio?: SacredAudioEffectOptions;
  };
};

export const SacredPetalOptions: SacredPetalOptions = {
  enable: true,
  shape: 'circle',
  circles: 8,
  nodes: 6,
  radius: 30,
  style: d(Style, {
    opacity: 0.3,
  }),
  effects: {
    offset: 'Spread',
    audio: d(SacredAudioEffectOptions, {
      enable: true,
    }),
  },
};
//#endregion

//#region SacredOptions
export type SacredOptions<
  TPetalOptions extends SacredPetalOptions = SacredPetalOptions,
  TLineOptions extends SacredLineOptions = SacredLineOptions,
> = {
  motherPetalOptions?: TPetalOptions;
  petalOptions?: TPetalOptions[];
  lineOptions?: TLineOptions[];
  effects?: {
    rotate?: boolean;
    offset?: boolean;
    audio?: boolean;
  };
  updateAudioMapInterval?: number;
  equations?: SacredEquations;
};

export const SacredOptions: SacredOptions = {
  equations: SacredEquations,
  petalOptions: [SacredPetalOptions],
  lineOptions: [SacredLineOptions],
  motherPetalOptions: d(SacredPetalOptions, {
    enable: false,
    shape: 'circle',
    radius: 50,
    style: {
      color: 'White',
      opacity: 0.3,
    },
    effects: {
      offset: 'Spread',
    },
  }),
  effects: {
    rotate: false,
    offset: false,
    audio: true,
  },
};
//#endregion
