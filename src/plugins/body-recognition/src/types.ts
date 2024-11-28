import { PoseDetectionData } from './poseDetection';
import { HandDetectionData } from './handDetection';
import { BodySegmentationData } from './bodySegmentation';

export type BodyRecognitionData = {
  segmentation: BodySegmentationData;
  poseDetection: PoseDetectionData;
  handDetection: HandDetectionData;
};

export * from './bodySegmentation';
export * from './poseDetection';
export * from './handDetection';
