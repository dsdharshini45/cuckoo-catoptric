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
  }

  clear() {
    this.ctx.fillStyle = '#12161f';
    this.ctx.fillRect(0, 0, this.width, this.height);
    this._drawGrid();
  }

  _drawGrid() {
    const ctx = this.ctx;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    const step = 40;

    ctx.beginPath();
    for (let x = step; x < this.width; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
    }
    for (let y = step; y < this.height; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
    }
    ctx.stroke();
  }

  drawWalls(walls) {
    const ctx = this.ctx;
    ctx.strokeStyle = '#4a5568';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (const w of walls) {
      ctx.moveTo(w.x1, w.y1);
      ctx.lineTo(w.x2, w.y2);
    }
    ctx.stroke();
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
      ctx.strokeStyle = m === selectedMirror ? '#f7c948' : '#7dd3fc';
      ctx.lineWidth = m === selectedMirror ? 7 : 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Pivot handle
      ctx.fillStyle = m === selectedMirror ? '#f7c948' : '#e6edf3';
      ctx.beginPath();
      ctx.arc(m.x, m.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawEmitter(emitter) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(emitter.x, emitter.y);
    ctx.rotate(emitter.angle);

    ctx.fillStyle = '#f0b429';
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0e1117';
    ctx.fillRect(6, -4, 12, 8);
    ctx.restore();
  }

  drawTarget(target, isLit) {
    const ctx = this.ctx;
    ctx.save();
    ctx.beginPath();
    ctx.arc(target.x, target.y, target.radius, 0, Math.PI * 2);
    ctx.fillStyle = isLit ? 'rgba(72, 187, 120, 0.25)' : 'rgba(240, 180, 41, 0.1)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = isLit ? '#48bb78' : '#f0b429';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(target.x, target.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = isLit ? '#48bb78' : '#f0b429';
    ctx.fill();
    ctx.restore();
  }

  drawBeam(points) {
    if (points.length < 2) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.strokeStyle = 'rgba(247, 201, 72, 0.85)';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#f0b429';
    ctx.shadowBlur = 12;

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.stroke();
    ctx.restore();
  }
}
