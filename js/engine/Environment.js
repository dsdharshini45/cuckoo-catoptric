/**
 * Renders a steampunk clockmaker's attic environment.
 * Static details (wooden beams, attic walls, arched window, shelves, antique clocks)
 * are pre-rendered to an offscreen canvas for high performance.
 * Lightweight elements (gears, dust motes) animate smoothly each frame.
 */
export class Environment {
  /**
   * @param {number} width
   * @param {number} height
   */
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.time = 0;

    // Offscreen cache for static background
    this.bgCanvas = document.createElement('canvas');
    this.bgCanvas.width = width;
    this.bgCanvas.height = height;
    this.bgCtx = this.bgCanvas.getContext('2d');

    // Animated mechanical gears
    this.gears = [
      { x: 110, y: 120, radius: 46, teeth: 12, speed: 0.25, color: '#6e4e2e' },
      { x: 175, y: 158, radius: 30, teeth: 9, speed: -0.38, color: '#8a6238' },
      { x: 845, y: 135, radius: 54, teeth: 14, speed: -0.2, color: '#5c4026' },
      { x: 780, y: 192, radius: 28, teeth: 8, speed: 0.4, color: '#8a6238' },
      { x: 860, y: 460, radius: 42, teeth: 11, speed: 0.22, color: '#6e4e2e' },
    ];

    // Floating warm dust motes
    this.motes = Array.from({ length: 28 }, (_, i) => ({
      x: (i * 97) % width,
      y: (i * 61) % height,
      r: 1 + (i % 3) * 0.6,
      vx: 4 + (i % 5) * 1.5,
      vy: -3 - (i % 4) * 1.2,
      alpha: 0.15 + (i % 4) * 0.08,
    }));

    this._bakeStaticBackground();
  }

  _bakeStaticBackground() {
    const ctx = this.bgCtx;
    const w = this.width;
    const h = this.height;

    // 1. Warm dark attic backdrop
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.35, 60, w * 0.5, h * 0.5, w * 0.75);
    bgGrad.addColorStop(0, '#2a1f18');
    bgGrad.addColorStop(0.6, '#1b1410');
    bgGrad.addColorStop(1, '#100c09');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Subtle vertical wood paneling
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.lineWidth = 2;
    for (let x = 0; x < w; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // 3. Arched attic window in center-back with warm amber glow
    this._drawAtticWindow(ctx, w * 0.5, 175, 76, 110);

    // 4. Slanted attic roof rafters
    ctx.fillStyle = '#241811';
    ctx.strokeStyle = '#3b281c';
    ctx.lineWidth = 3;

    // Left rafter
    ctx.beginPath();
    ctx.moveTo(0, 140);
    ctx.lineTo(260, 0);
    ctx.lineTo(310, 0);
    ctx.lineTo(0, 190);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Right rafter
    ctx.beginPath();
    ctx.moveTo(w, 140);
    ctx.lineTo(w - 260, 0);
    ctx.lineTo(w - 310, 0);
    ctx.lineTo(w, 190);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Top horizontal tie-beam
    ctx.fillStyle = '#2c1d14';
    ctx.fillRect(0, 0, w, 26);
    ctx.strokeRect(0, 0, w, 26);

    // 5. Wooden platforms / shelves
    this._drawWoodenPlatform(ctx, 40, 340, 190, 18);
    this._drawWoodenPlatform(ctx, 730, 310, 190, 18);
    this._drawWoodenPlatform(ctx, 0, h - 28, w, 28); // Attic floor

    // 6. Antique clocks on shelves / walls
    this._drawAntiqueClock(ctx, 135, 290, 34);
    this._drawAntiqueClock(ctx, 825, 255, 40);
    this._drawGrandfatherClock(ctx, 62, 340, 56, 172);
  }

  _drawAtticWindow(ctx, cx, cy, rx, ry) {
    ctx.save();
    // Warm light cone
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy + 40, 260);
    glow.addColorStop(0, 'rgba(255, 196, 107, 0.22)');
    glow.addColorStop(1, 'rgba(255, 196, 107, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 260, cy - 140, 520, 420);

    // Window arch
    ctx.beginPath();
    ctx.arc(cx, cy - 20, rx, Math.PI, 0);
    ctx.lineTo(cx + rx, cy + ry * 0.5);
    ctx.lineTo(cx - rx, cy + ry * 0.5);
    ctx.closePath();

    const glassGrad = ctx.createLinearGradient(cx, cy - ry, cx, cy + ry * 0.5);
    glassGrad.addColorStop(0, '#5a4228');
    glassGrad.addColorStop(1, '#2b2017');
    ctx.fillStyle = glassGrad;
    ctx.fill();

    ctx.lineWidth = 6;
    ctx.strokeStyle = '#3b281c';
    ctx.stroke();

    // Window mullions
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 20 - rx);
    ctx.lineTo(cx, cy + ry * 0.5);
    ctx.moveTo(cx - rx, cy + 10);
    ctx.lineTo(cx + rx, cy + 10);
    ctx.stroke();
    ctx.restore();
  }

  _drawWoodenPlatform(ctx, x, y, w, h) {
    ctx.save();
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, '#4f3524');
    grad.addColorStop(1, '#2e1e14');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = '#1a100a';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);

    // Brass rivets
    ctx.fillStyle = '#b08446';
    for (let rx = x + 16; rx < x + w - 12; rx += 64) {
      ctx.beginPath();
      ctx.arc(rx, y + h / 2, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawAntiqueClock(ctx, cx, cy, r) {
    ctx.save();
    // Brass bezel
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = '#261b12';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#9e733b';
    ctx.stroke();

    // Parchment face
    ctx.beginPath();
    ctx.arc(cx, cy, r - 5, 0, Math.PI * 2);
    ctx.fillStyle = '#d9c5a0';
    ctx.fill();

    // Clock hands
    ctx.strokeStyle = '#261b12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + r * 0.45, cy - r * 0.35);
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx - r * 0.25, cy - r * 0.55);
    ctx.stroke();
    ctx.restore();
  }

  _drawGrandfatherClock(ctx, x, y, w, h) {
    ctx.save();
    ctx.fillStyle = '#332216';
    ctx.strokeStyle = '#1a100a';
    ctx.lineWidth = 2;
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);

    // Clock face
    this._drawAntiqueClock(ctx, x + w / 2, y + 32, 18);

    // Pendulum window
    ctx.fillStyle = '#1c130d';
    ctx.fillRect(x + 12, y + 62, w - 24, h - 78);
    ctx.strokeStyle = '#8a6238';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 12, y + 62, w - 24, h - 78);

    // Brass pendulum
    ctx.strokeStyle = '#b08446';
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + 66);
    ctx.lineTo(x + w / 2, y + h - 30);
    ctx.stroke();
    ctx.fillStyle = '#c9974c';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h - 26, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  update(dt) {
    this.time += dt;
    for (const m of this.motes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.x > this.width) m.x = 0;
      if (m.y < 0) m.y = this.height;
    }
  }

  render(ctx) {
    // Blit pre-rendered static attic
    ctx.drawImage(this.bgCanvas, 0, 0);

    // Draw animated background gears
    for (const g of this.gears) {
      this._drawGear(ctx, g.x, g.y, g.radius, g.teeth, this.time * g.speed, g.color);
    }

    // Draw floating warm dust motes
    ctx.save();
    for (const m of this.motes) {
      ctx.fillStyle = `rgba(255, 214, 145, ${m.alpha})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawGear(ctx, cx, cy, radius, teeth, angle, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.lineWidth = 2;

    const innerR = radius * 0.78;
    const step = (Math.PI * 2) / teeth;

    ctx.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.35;
      const a2 = a0 + step * 0.5;
      const a3 = a0 + step * 0.85;

      if (i === 0) ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      else ctx.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);

      ctx.lineTo(Math.cos(a1) * radius, Math.sin(a1) * radius);
      ctx.lineTo(Math.cos(a2) * radius, Math.sin(a2) * radius);
      ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Center hub
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.28, 0, Math.PI * 2);
    ctx.fillStyle = '#1b1410';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
