/**
 * 2D raycasting and reflection math for catoptric (flat & parabolic mirror) mechanics.
 */

const EPSILON = 1e-4;

/**
 * Computes ray-segment intersection.
 * @returns {{ t: number, x: number, y: number, nx: number, ny: number } | null}
 */
export function intersectRaySegment(px, py, dx, dy, ax, ay, bx, by) {
  const sx = bx - ax;
  const sy = by - ay;
  const denom = dx * sy - dy * sx;

  if (Math.abs(denom) < EPSILON) return null;

  const qpx = ax - px;
  const qpy = ay - py;
  const t = (qpx * sy - qpy * sx) / denom;
  const u = (qpx * dy - qpy * dx) / denom;

  if (t > EPSILON && u >= 0 && u <= 1) {
    const len = Math.hypot(sx, sy);
    let nx = -sy / len;
    let ny = sx / len;
    if (dx * nx + dy * ny > 0) {
      nx = -nx;
      ny = -ny;
    }
    return {
      t,
      x: px + t * dx,
      y: py + t * dy,
      nx,
      ny,
    };
  }
  return null;
}

/**
 * Computes ray-circle intersection.
 * @returns {{ t: number, x: number, y: number } | null}
 */
export function intersectRayCircle(px, py, dx, dy, cx, cy, r) {
  const fx = px - cx;
  const fy = py - cy;
  const b = 2 * (fx * dx + fy * dy);
  const c = fx * fx + fy * fy - r * r;
  const disc = b * b - 4 * c;
  if (disc < 0) return null;

  const sqrtDisc = Math.sqrt(disc);
  const t1 = (-b - sqrtDisc) / 2;
  const t2 = (-b + sqrtDisc) / 2;
  const t = t1 > EPSILON ? t1 : t2 > EPSILON ? t2 : -1;
  if (t < 0) return null;

  return { t, x: px + t * dx, y: py + t * dy };
}

/**
 * Generates line segments for a flat or parabolic reflector.
 * Parabolic curve in local space: y = curvature * x^2
 */
export function getReflectorSegments(mirror) {
  const half = mirror.length / 2;
  const cos = Math.cos(mirror.angle);
  const sin = Math.sin(mirror.angle);

  if (mirror.type !== 'parabolic') {
    return [{
      x1: mirror.x - cos * half,
      y1: mirror.y - sin * half,
      x2: mirror.x + cos * half,
      y2: mirror.y + sin * half,
    }];
  }

  const segments = [];
  const steps = 12;
  const k = mirror.curvature ?? 0.0045;

  const toWorld = (lx, ly) => ({
    x: mirror.x + lx * cos - ly * sin,
    y: mirror.y + lx * sin + ly * cos,
  });

  let prev = toWorld(-half, k * half * half);
  for (let i = 1; i <= steps; i++) {
    const lx = -half + (mirror.length * i) / steps;
    const ly = k * lx * lx;
    const curr = toWorld(lx, ly);
    segments.push({ x1: prev.x, y1: prev.y, x2: curr.x, y2: curr.y });
    prev = curr;
  }
  return segments;
}

/**
 * Traces a single ray through reflectors, walls, and solar receivers.
 * Requires at least one reflection (bounce > 0) to activate a receiver,
 * preventing false detection from direct unreflected sunlight.
 */
function traceSingleRay(ox, oy, angle, reflectorSegments, walls, pendulums, gears, weights, receivers, maxBounces) {
  const points = [{ x: ox, y: oy }];
  let px = ox;
  let py = oy;
  let dx = Math.cos(angle);
  let dy = Math.sin(angle);
  const hitReceiverIndices = new Set();

  for (let bounce = 0; bounce < maxBounces; bounce++) {
    let closest = { t: 2000, type: 'none', x: px + dx * 2000, y: py + dy * 2000, index: -1 };

    // Only allow receiver activation from reflected sunlight (bounce > 0)
    if (bounce > 0) {
      for (let i = 0; i < receivers.length; i++) {
        const r = receivers[i];
        const hit = intersectRayCircle(px, py, dx, dy, r.x, r.y, r.radius);
        if (hit && hit.t < closest.t) {
          closest = { ...hit, type: 'receiver', index: i };
        }
      }
    }

    for (const wall of walls) {
      const hit = intersectRaySegment(px, py, dx, dy, wall.x1, wall.y1, wall.x2, wall.y2);
      if (hit && hit.t < closest.t) {
        closest = { ...hit, type: 'wall', index: -1 };
      }
    }

    for (const p of pendulums) {
      if (p.bobX === undefined || p.bobY === undefined) continue;
      const bobHit = intersectRayCircle(px, py, dx, dy, p.bobX, p.bobY, p.bobRadius);
      if (bobHit && bobHit.t < closest.t) {
        closest = { ...bobHit, type: 'wall', index: -1 };
      }
    }

    for (const g of gears) {
      const gearHit = intersectRayCircle(px, py, dx, dy, g.x, g.y, g.radius);
      if (gearHit && gearHit.t < closest.t) {
        closest = { ...gearHit, type: 'wall', index: -1 };
      }
    }

    for (const w of weights) {
      if (w.currentY === undefined) continue;
      const hw = w.width / 2;
      const hh = w.height / 2;
      const x1 = w.x - hw, x2 = w.x + hw;
      const y1 = w.currentY - hh, y2 = w.currentY + hh;
      const edges = [
        [x1, y1, x2, y1],
        [x2, y1, x2, y2],
        [x2, y2, x1, y2],
        [x1, y2, x1, y1],
      ];
      for (const [ax, ay, bx, by] of edges) {
        const hit = intersectRaySegment(px, py, dx, dy, ax, ay, bx, by);
        if (hit && hit.t < closest.t) {
          closest = { ...hit, type: 'wall', index: -1 };
        }
      }
    }

    for (const seg of reflectorSegments) {
      const hit = intersectRaySegment(px, py, dx, dy, seg.x1, seg.y1, seg.x2, seg.y2);
      if (hit && hit.t < closest.t) {
        closest = { ...hit, type: 'mirror', index: -1 };
      }
    }

    points.push({ x: closest.x, y: closest.y });

    if (closest.type === 'receiver') {
      hitReceiverIndices.add(closest.index);
      break;
    }

    if (closest.type !== 'mirror') {
      break;
    }

    const dot = dx * closest.nx + dy * closest.ny;
    dx = dx - 2 * dot * closest.nx;
    dy = dy - 2 * dot * closest.ny;
    // Offset slightly along normal to prevent self-intersection on next bounce
    px = closest.x + closest.nx * 0.5;
    py = closest.y + closest.ny * 0.5;
  }

  return { points, hitReceiverIndices };
}

/**
 * Traces a bundle of realistic 2D sunlight rays from the emitter.
 * Pre-computes reflector segments once per call for optimal performance.
 */
export function traceSunlight(emitter, mirrors, walls, receivers, rayCount = 5, spreadWidth = 20, maxBounces = 6, pendulums = [], gears = [], weights = []) {
  const reflectorSegments = [];
  for (const m of mirrors) {
    reflectorSegments.push(...getReflectorSegments(m));
  }

  const perpX = -Math.sin(emitter.angle);
  const perpY = Math.cos(emitter.angle);
  const rays = [];
  const hitReceiverIndices = new Set();

  for (let i = 0; i < rayCount; i++) {
    const offset = rayCount === 1 ? 0 : ((i / (rayCount - 1)) - 0.5) * spreadWidth;
    const ox = emitter.x + perpX * offset;
    const oy = emitter.y + perpY * offset;
    const res = traceSingleRay(ox, oy, emitter.angle, reflectorSegments, walls, pendulums, gears, weights, receivers, maxBounces);
    rays.push(res.points);
    for (const idx of res.hitReceiverIndices) {
      hitReceiverIndices.add(idx);
    }
  }

  const allReceiversHit = receivers.length > 0 && hitReceiverIndices.size === receivers.length;
  return { rays, hitReceiverIndices, allReceiversHit };
}
