export const level2 = {
  name: 'Double Reflection',
  emitter: { x: 120, y: 420, angle: -Math.PI / 4 },
  target: { x: 820, y: 400, radius: 22 },
  mirrors: [
    { x: 340, y: 200, length: 110, angle: 0.1 },
    { x: 700, y: 200, length: 110, angle: -0.6 },
  ],
  walls: [
    { x1: 520, y1: 280, x2: 520, y2: 490 },
  ],
};
