export type ClickerSettings = {
  interval: number;
  button: 'Left' | 'Right' | 'Middle';
  repeatType: 'Infinite' | 'Count';
  repeatCount: number;
};
