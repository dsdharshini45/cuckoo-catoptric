export const level1 = {
  name: 'The Morning Chime',
  emitter: { x: 140, y: 270, angle: 0 },
  receivers: [
    { x: 480, y: 110, radius: 22 },
  ],
  mirrors: [
    { x: 480, y: 270, length: 130, angle: -0.45, type: 'parabolic', curvature: 0.004 },
  ],
  walls: [
    { x1: 300, y1: 60, x2: 300, y2: 190 },
  ],
};
