export const level5 = {
  name: "Clockmaker's Finale",
  timeLimit: 50,
  rayCount: 5,
  spreadWidth: 16,
  maxBounces: 8,
  objective: 'Final Challenge: Master pendulums, cuckoo weights, and reflectors to light all 3 final receivers!',
  emitter: { x: 100, y: 270, angle: 0 },
  receivers: [
    { x: 480, y: 85, radius: 17 },
    { x: 480, y: 455, radius: 17 },
    { x: 860, y: 270, radius: 18 },
  ],
  mirrors: [
    { x: 270, y: 270, length: 110, angle: 0.5, type: 'parabolic', curvature: 0.005 },
    { x: 640, y: 155, length: 110, angle: -0.4, type: 'parabolic', curvature: -0.004 },
    { x: 640, y: 385, length: 110, angle: 0.4, type: 'parabolic', curvature: 0.004 },
  ],
  walls: [
    { x1: 760, y1: 70, x2: 760, y2: 195 },
    { x1: 760, y1: 345, x2: 760, y2: 470 },
  ],
  pendulums: [
    { pivotX: 460, pivotY: 20, length: 165, bobRadius: 20, maxAngle: 0.45, speed: 1.7, phase: 0 },
  ],
  weights: [
    { x: 560, baseY: 270, amplitude: 100, width: 26, height: 44, speed: 1.9, phase: 1.2 },
  ],
};
