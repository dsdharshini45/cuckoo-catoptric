export const level3 = {
  name: 'Gearbox Challenge',
  timeLimit: 45,
  rayCount: 5,
  spreadWidth: 18,
  maxBounces: 7,
  objective: 'Coordinate all 3 parabolic reflectors around the mechanical gears to light every receiver.',
  emitter: { x: 100, y: 120, angle: 0.28 },
  receivers: [
    { x: 320, y: 430, radius: 20 },
    { x: 640, y: 110, radius: 20 },
    { x: 850, y: 390, radius: 20 },
  ],
  mirrors: [
    { x: 320, y: 185, length: 115, angle: 0.45, type: 'parabolic', curvature: 0.004 },
    { x: 520, y: 320, length: 115, angle: -0.5, type: 'parabolic', curvature: -0.0035 },
    { x: 740, y: 230, length: 115, angle: 0.6, type: 'parabolic', curvature: 0.004 },
  ],
  walls: [
    { x1: 450, y1: 60, x2: 450, y2: 200 },
  ],
  gears: [
    { x: 430, y: 310, radius: 38, teeth: 10, speed: 0.5 },
    { x: 660, y: 360, radius: 44, teeth: 12, speed: -0.4 },
  ],
};
