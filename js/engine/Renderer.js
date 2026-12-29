import { Environment } from './Environment.js';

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
  }

  update(dt) {
    this.environment.update(dt);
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

  drawMirrors(mirrors, selectedMirror) {
    const ctx = this.ctx;
    for (const m of mirrors) {
      const half = m.length / 2;
      const cos = Math.cos(m.angle);
      const sin = Math.sin(m.angle);
      const x1 = m.x - cos * half;
      const y1 = m.y - sin * half;
      const x2 = m.x + cos * half;
      const y2 = m.y + sin * half;

      ctx.save();
      // Brass backing
      ctx.strokeStyle = m === selectedMirror ? '#f7c948' : '#b08446';
      ctx.lineWidth = m === selectedMirror ? 9 : 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Reflective glass edge
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Brass pivot handle
      ctx.fillStyle = m === selectedMirror ? '#f7c948' : '#d4a359';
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

  drawTarget(target, isLit) {
    const ctx = this.ctx;
    ctx.save();
    ctx.beginPath();
    ctx.arc(target.x, target.y, target.radius, 0, Math.PI * 2);
    ctx.fillStyle = isLit ? 'rgba(72, 187, 120, 0.28)' : 'rgba(240, 180, 41, 0.14)';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = isLit ? '#48bb78' : '#d4a359';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(target.x, target.y, 7, 0, Math.PI * 2);
    ctx.fillStyle = isLit ? '#48bb78' : '#f0b429';
    ctx.fill();
    ctx.restore();
  }

  drawBeam(points) {
    if (points.length < 2) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 214, 102, 0.9)';
    ctx.lineWidth = 3.5;
    ctx.shadowColor = '#f0b429';
    ctx.shadowBlur = 14;

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.stroke();
    ctx.restore();
  }
}
