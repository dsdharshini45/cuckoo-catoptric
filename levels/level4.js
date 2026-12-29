export const level4 = {
  name: 'Cuckoo Chaos',
  timeLimit: 45,
  rayCount: 5,
  spreadWidth: 16,
  maxBounces: 7,
  objective: 'Observe the unsynchronized cuckoo weights and time your reflections to light all 3 receivers.',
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
    { x1: 380, y1: 60, x2: 380, y2: 170 },
  ],
  weights: [
    { x: 390, baseY: 260, amplitude: 95, width: 28, height: 48, speed: 1.4, phase: 0 },
    { x: 610, baseY: 270, amplitude: 105, width: 28, height: 48, speed: 2.1, phase: 1.7 },
  ],
};
