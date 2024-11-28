import { DrawingContext } from '@sacredjs/frontend/context';

export type ProjectionMappingOptions = {
  enabled?: boolean;
  multi?: boolean;
  editMode?: boolean;
  state?: any;
};

export const ProjectionMappingOptions: ProjectionMappingOptions = {
  enabled: false,
  multi: false,
  editMode: true,
};

export type ProjectionMappingDisplay = (context: DrawingContext) => void;
