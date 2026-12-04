import { sketch } from '@igrajs/core';

export default sketch({}, ({ width, height, d2 }) => {
  return ({ time }) => {
    d2.fillStyle = '#111';
    d2.fillRect(0, 0, width, height);
    d2.fillStyle = '#fff';
    d2.textAlign = 'center';
    d2.fillText(`{{name}} ${time.toFixed(2)}`, width / 2, height / 2);
  };
});
