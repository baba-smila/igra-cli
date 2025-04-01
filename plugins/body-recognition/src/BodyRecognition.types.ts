import { Keypoint } from '@tensorflow-models/pose-detection';

export type Observer = {
  keypoints: Keypoint[];
  eyes: {
    left: Keypoint;
    right: Keypoint;
  };
  nose: Keypoint;
  // TODO: Add more body parts
  score: number;
  // Calculated values
  distance: number;
  ltrPosition: number;
  middle: boolean;
};
