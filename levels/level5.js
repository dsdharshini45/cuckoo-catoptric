export const level5 = {
  name: 'Grandmaster Horology',
  timeLimit: 35,
  rayCount: 5,
  spreadWidth: 14,
  maxBounces: 8,
  emitter: { x: 100, y: 270, angle: 0 },
  receivers: [
    { x: 480, y: 90, radius: 16 },
    { x: 480, y: 450, radius: 16 },
    { x: 860, y: 270, radius: 18 },
  ],
  mirrors: [
    { x: 280, y: 270, length: 105, angle: 0.5, type: 'parabolic', curvature: 0.005 },
    { x: 640, y: 160, length: 105, angle: -0.4, type: 'parabolic', curvature: -0.004 },
    { x: 640, y: 380, length: 105, angle: 0.4, type: 'parabolic', curvature: 0.004 },
  ],
  walls: [
    { x1: 410, y1: 180, x2: 410, y2: 360 },
    { x1: 760, y1: 80, x2: 760, y2: 200 },
    { x1: 760, y1: 340, x2: 760, y2: 460 },
  ],
};
