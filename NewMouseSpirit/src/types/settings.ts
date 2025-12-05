export type RandomizationSettings = {
  enablePositionRandomization: boolean;
  maxPositionOffset: number; // pixels

  enableDelayRandomization: boolean;
  minDelayMultiplier: number;
  maxDelayMultiplier: number;

  enableCurveRandomization: boolean; // For mouse movement paths
};
