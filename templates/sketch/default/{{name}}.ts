import { sketch } from '@igrajs/core';

// Sketch settings control its name, animation, and background.
const settings = {
  name: '{{name}}',
  animate: true,
  background: '#111',
};

// width and height are canvas dimensions; d2 draws to the canvas; settings holds this sketch's options.
export default sketch(settings, ({ width, height, d2, settings }) => {
  // This function runs once per frame.
  return () => {
    if (!d2) throw new Error('2D canvas context is unavailable.');

    d2.fillStyle = '#111';
    d2.fillRect(0, 0, width, height);
    d2.fillStyle = '#fff';
    d2.textAlign = 'center';
    d2.fillText(settings.name ?? '{{name}}', width / 2, height / 2);
  };
});
