export const level1 = {
  name: 'Attic Awakening',
  timeLimit: 60,
  rayCount: 5,
  spreadWidth: 22,
  maxBounces: 6,
  objective: 'Tutorial: Drag a reflector (or use ←/→ & Tab) to bounce sunlight into both solar receivers.',
  emitter: { x: 130, y: 270, angle: 0 },
  receivers: [
    { x: 420, y: 120, radius: 26 },
    { x: 760, y: 390, radius: 26 },
  ],
  mirrors: [
    { x: 420, y: 270, length: 140, angle: -0.5, type: 'parabolic', curvature: 0.0035 },
    { x: 700, y: 210, length: 140, angle: 0.5, type: 'parabolic', curvature: 0.0035 },
  ],
  walls: [],
};
