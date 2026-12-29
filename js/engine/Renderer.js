import { Environment } from './Environment.js';
import { getReflectorSegments } from './Physics.js';

/**
 * Renders the 2D game world onto the HTML5 Canvas.
 */
export class Renderer {
  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   * @param {number} height
   */
  constructor(ctx, width, height) {
    this.ctx = ctx;
    this.width = width;
    this.height = height;
    this.environment = new Environment(width, height);
    this.particles = [];
  }

  spawnActivationBurst(x, y) {
    const count = 14;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
      const speed = 55 + Math.random() * 65;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.65,
        maxLife: 0.65,
        r: 2 + Math.random() * 2,
      });
    }
    if (this.particles.length > 80) {
      this.particles.splice(0, this.particles.length - 80);
    }
  }

  update(dt) {
    this.environment.update(dt);
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  drawParticles() {
    if (this.particles.length === 0) return;
    const ctx = this.ctx;
    ctx.save();
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = `rgba(104, 211, 145, ${alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * alpha, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  clear() {
    this.environment.render(this.ctx);
  }

  drawWalls(walls) {
    const ctx = this.ctx;
    ctx.save();
    ctx.strokeStyle = '#5c3d28';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (const w of walls) {
      ctx.moveTo(w.x1, w.y1);
      ctx.lineTo(w.x2, w.y2);
    }
    ctx.stroke();

    // Brass trim highlight
    ctx.strokeStyle = '#8a6238';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  drawPendulums(pendulums) {
    if (!pendulums || pendulums.length === 0) return;
    const ctx = this.ctx;

    for (const p of pendulums) {
      if (p.bobX === undefined || p.bobY === undefined) continue;
      ctx.save();
      // Rod
      ctx.strokeStyle = '#8a6238';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(p.pivotX, p.pivotY);
      ctx.lineTo(p.bobX, p.bobY);
      ctx.stroke();

      // Pivot
      ctx.fillStyle = '#d4a359';
      ctx.beginPath();
      ctx.arc(p.pivotX, p.pivotY, 5, 0, Math.PI * 2);
      ctx.fill();

      // Heavy brass bob
      ctx.fillStyle = '#7c5329';
      ctx.beginPath();
      ctx.arc(p.bobX, p.bobY, p.bobRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#b08446';
      ctx.stroke();
      ctx.restore();
    }
  }

  drawObstacleGears(gears) {
    if (!gears || gears.length === 0) return;
    const t = this.environment.time;
    for (const g of gears) {
      this.environment._drawGear(
        this.ctx,
        g.x,
        g.y,
        g.radius,
        g.teeth ?? 12,
        t * (g.speed ?? 0.5),
        '#7c5329'
      );
    }
  }

  drawCuckooWeights(weights) {
    if (!weights || weights.length === 0) return;
    const ctx = this.ctx;
    const pulse = 0.5 + 0.5 * Math.sin(this.environment.time * 6);

    for (const w of weights) {
      if (w.currentY === undefined) continue;
      const hw = w.width / 2;
      const hh = w.height / 2;

      ctx.save();
      // Dashed travel-path warning indicator
      ctx.strokeStyle = 'rgba(240, 180, 41, 0.25)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(w.x, w.baseY - w.amplitude);
      ctx.lineTo(w.x, w.baseY + w.amplitude);
      ctx.stroke();
      ctx.setLineDash([]);

      // Chain from top
      ctx.strokeStyle = '#8a6238';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w.x, 26);
      ctx.lineTo(w.x, w.currentY - hh);
      ctx.stroke();

      // Weight body
      ctx.fillStyle = '#4a3222';
      ctx.fillRect(w.x - hw, w.currentY - hh, w.width, w.height);

      // Pulsing amber warning border
      ctx.strokeStyle = `rgba(240, 180, 41, ${0.45 + 0.4 * pulse})`;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(w.x - hw, w.currentY - hh, w.width, w.height);
      ctx.restore();
    }
  }

  drawMirrors(mirrors, selectedMirror, isAligned = false) {
    const ctx = this.ctx;
    for (const m of mirrors) {
      const segs = getReflectorSegments(m);
      const isSelected = m === selectedMirror;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (isAligned) {
        ctx.shadowColor = '#48bb78';
        ctx.shadowBlur = 12;
      }

      // Brass backing
      ctx.strokeStyle = isAligned ? '#48bb78' : isSelected ? '#f7c948' : '#b08446';
      ctx.lineWidth = isSelected ? 9 : 7;
      ctx.beginPath();
      ctx.moveTo(segs[0].x1, segs[0].y1);
      for (const s of segs) ctx.lineTo(s.x2, s.y2);
      ctx.stroke();

      // Reflective glass edge
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(segs[0].x1, segs[0].y1);
      for (const s of segs) ctx.lineTo(s.x2, s.y2);
      ctx.stroke();

      // Brass pivot handle
      ctx.fillStyle = isAligned ? '#48bb78' : isSelected ? '#f7c948' : '#d4a359';
      ctx.beginPath();
      ctx.arc(m.x, m.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#261b12';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
  }

  drawEmitter(emitter) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(emitter.x, emitter.y);
    ctx.rotate(emitter.angle);

    // Ornate brass cuckoo housing
    ctx.fillStyle = '#b08446';
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#261b12';
    ctx.stroke();

    // Lens aperture
    ctx.fillStyle = '#f7c948';
    ctx.fillRect(8, -5, 12, 10);
    ctx.strokeRect(8, -5, 12, 10);
    ctx.restore();
  }

  drawReceivers(receivers) {
    const ctx = this.ctx;
    const t = this.environment.time;

    for (const r of receivers) {
      const isLit = Boolean(r.active);
      const pulse = 0.5 + 0.5 * Math.sin(t * 5);

      ctx.save();
      if (isLit) {
        // Expanding success halo
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius + 8 + pulse * 6, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(72, 187, 120, ${0.45 - pulse * 0.25})`;
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.shadowColor = '#48bb78';
        ctx.shadowBlur = 16;
      }

      // Outer solar receiver ring
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.fillStyle = isLit ? 'rgba(72, 187, 120, 0.32)' : 'rgba(240, 180, 41, 0.14)';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = isLit ? '#48bb78' : '#d4a359';
      ctx.stroke();

      // Inner core
      ctx.beginPath();
      ctx.arc(r.x, r.y, isLit ? 8 + pulse * 2 : 6, 0, Math.PI * 2);
      ctx.fillStyle = isLit ? '#68d391' : '#f0b429';
      ctx.fill();
      ctx.restore();
    }
  }

  drawBeam(rays) {
    if (!rays || rays.length === 0) return;
    const ctx = this.ctx;
    const pulse = 0.75 + 0.2 * Math.sin(this.environment.time * 4);

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Soft outer sunlight glow (batched)
    ctx.strokeStyle = `rgba(240, 180, 41, ${0.22 * pulse})`;
    ctx.lineWidth = 8;
    ctx.beginPath();
    for (const points of rays) {
      if (points.length < 2) continue;
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.stroke();

    // Crisp inner sunlight rays (batched)
    ctx.strokeStyle = `rgba(255, 228, 132, ${0.85 * pulse})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (const points of rays) {
      if (points.length < 2) continue;
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.stroke();
    ctx.restore();
  }
}
