export const level2 = {
  name: 'Pendulum Passage',
  timeLimit: 50,
  rayCount: 5,
  spreadWidth: 20,
  maxBounces: 6,
  objective: 'Time your reflections around the swinging pendulum to activate both solar receivers.',
  emitter: { x: 120, y: 420, angle: -Math.PI / 4 },
  receivers: [
    { x: 700, y: 100, radius: 20 },
    { x: 820, y: 400, radius: 22 },
  ],
  mirrors: [
    { x: 340, y: 200, length: 125, angle: 0.1, type: 'parabolic', curvature: 0.0045 },
    { x: 700, y: 200, length: 125, angle: -0.6, type: 'parabolic', curvature: -0.0035 },
  ],
  walls: [
    { x1: 520, y1: 280, x2: 520, y2: 490 },
  ],
  pendulums: [
    { pivotX: 520, pivotY: 30, length: 175, bobRadius: 22, maxAngle: 0.55, speed: 1.8, phase: 0 },
  ],
};
