/**
 * 2D raycasting and reflection math for catoptric (mirror) mechanics.
 */

const EPSILON = 1e-4;

/**
 * Computes ray-segment intersection.
 * Ray: P + t * D (t >= 0)
 * Segment: A to B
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
 * Traces a light beam through mirrors, walls, and targets.
 */
export function traceBeam(emitter, mirrors, walls, target, maxBounces = 8) {
  const points = [{ x: emitter.x, y: emitter.y }];
  let px = emitter.x;
  let py = emitter.y;
  let dx = Math.cos(emitter.angle);
  let dy = Math.sin(emitter.angle);
  let hitTarget = false;

  for (let bounce = 0; bounce < maxBounces; bounce++) {
    let closest = { t: 2000, type: 'none', x: px + dx * 2000, y: py + dy * 2000 };

    // Check target
    const targetHit = intersectRayCircle(px, py, dx, dy, target.x, target.y, target.radius);
    if (targetHit && targetHit.t < closest.t) {
      closest = { ...targetHit, type: 'target' };
    }

    // Check walls
    for (const wall of walls) {
      const hit = intersectRaySegment(px, py, dx, dy, wall.x1, wall.y1, wall.x2, wall.y2);
      if (hit && hit.t < closest.t) {
        closest = { ...hit, type: 'wall' };
      }
    }

    // Check mirrors
    for (const mirror of mirrors) {
      const half = mirror.length / 2;
      const cos = Math.cos(mirror.angle);
      const sin = Math.sin(mirror.angle);
      const x1 = mirror.x - cos * half;
      const y1 = mirror.y - sin * half;
      const x2 = mirror.x + cos * half;
      const y2 = mirror.y + sin * half;

      const hit = intersectRaySegment(px, py, dx, dy, x1, y1, x2, y2);
      if (hit && hit.t < closest.t) {
        closest = { ...hit, type: 'mirror' };
      }
    }

    points.push({ x: closest.x, y: closest.y });

    if (closest.type === 'target') {
      hitTarget = true;
      break;
    }

    if (closest.type !== 'mirror') {
      break;
    }

    // Reflect direction: D' = D - 2(D·N)N
    const dot = dx * closest.nx + dy * closest.ny;
    dx = dx - 2 * dot * closest.nx;
    dy = dy - 2 * dot * closest.ny;
    px = closest.x;
    py = closest.y;
  }

  return { points, hitTarget };
}
