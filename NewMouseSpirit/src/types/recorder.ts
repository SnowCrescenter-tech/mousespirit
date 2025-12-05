export type RecordedEvent = {
  type: 'MouseMove' | 'MouseDown' | 'MouseUp' | 'KeyDown' | 'KeyUp' | 'Scroll';
  x?: number;
  y?: number;
  button?: string;
  key?: string;
  delay?: number;
};

export type MacroScript = {
  name: string;
  events: RecordedEvent[];
};
