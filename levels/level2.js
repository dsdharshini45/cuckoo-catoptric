export const level2 = {
  name: 'Double Reflection',
  emitter: { x: 120, y: 420, angle: -Math.PI / 4 },
  receivers: [
    { x: 700, y: 100, radius: 20 },
    { x: 820, y: 400, radius: 22 },
  ],
  mirrors: [
    { x: 340, y: 200, length: 120, angle: 0.1, type: 'parabolic', curvature: 0.0045 },
    { x: 700, y: 200, length: 120, angle: -0.6, type: 'parabolic', curvature: -0.0035 },
  ],
  walls: [
    { x1: 520, y1: 280, x2: 520, y2: 490 },
  ],
};
