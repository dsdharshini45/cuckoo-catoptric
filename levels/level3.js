export const level3 = {
  name: 'The Pendulum Vault',
  timeLimit: 45,
  rayCount: 5,
  spreadWidth: 18,
  maxBounces: 6,
  emitter: { x: 110, y: 120, angle: 0.35 },
  receivers: [
    { x: 520, y: 420, radius: 20 },
    { x: 840, y: 140, radius: 20 },
  ],
  mirrors: [
    { x: 320, y: 210, length: 115, angle: 0.4, type: 'parabolic', curvature: 0.004 },
    { x: 640, y: 310, length: 115, angle: -0.5, type: 'parabolic', curvature: -0.0035 },
  ],
  walls: [
    { x1: 450, y1: 60, x2: 450, y2: 260 },
    { x1: 720, y1: 220, x2: 720, y2: 480 },
  ],
};
