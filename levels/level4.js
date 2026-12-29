export const level4 = {
  name: 'Clockwork Prism',
  timeLimit: 40,
  rayCount: 5,
  spreadWidth: 16,
  maxBounces: 7,
  emitter: { x: 100, y: 440, angle: -0.55 },
  receivers: [
    { x: 240, y: 110, radius: 18 },
    { x: 600, y: 120, radius: 18 },
    { x: 850, y: 390, radius: 18 },
  ],
  mirrors: [
    { x: 300, y: 310, length: 110, angle: -0.2, type: 'parabolic', curvature: 0.0045 },
    { x: 480, y: 230, length: 110, angle: 0.35, type: 'flat' },
    { x: 720, y: 250, length: 110, angle: -0.7, type: 'parabolic', curvature: 0.004 },
  ],
  walls: [
    { x1: 380, y1: 60, x2: 380, y2: 180 },
    { x1: 580, y1: 280, x2: 580, y2: 480 },
  ],
};
