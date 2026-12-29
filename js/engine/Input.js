/**
 * Handles keyboard and pointer input, translating pointer coordinates
 * into logical canvas space (960x540).
 */
export class Input {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {number} logicalWidth
   * @param {number} logicalHeight
   */
  constructor(canvas, logicalWidth, logicalHeight) {
    this.canvas = canvas;
    this.logicalWidth = logicalWidth;
    this.logicalHeight = logicalHeight;

    this.keys = new Set();
    this.pointer = { x: 0, y: 0, isDown: false };
    this.onPointerDownCallbacks = [];
    this.onPointerUpCallbacks = [];
    this.onPointerMoveCallbacks = [];
    this.onKeyDownCallbacks = [];

    this._bindEvents();
  }

  _toLogicalCoords(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.logicalWidth / rect.width;
    const scaleY = this.logicalHeight / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  _bindEvents() {
    window.addEventListener('keydown', (e) => {
      this.keys.add(e.code);
      for (const cb of this.onKeyDownCallbacks) cb(e.code, e);
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      const pos = this._toLogicalCoords(e.clientX, e.clientY);
      this.pointer.x = pos.x;
      this.pointer.y = pos.y;
      this.pointer.isDown = true;
      for (const cb of this.onPointerDownCallbacks) cb(pos.x, pos.y, e);
    });

    window.addEventListener('pointermove', (e) => {
      const pos = this._toLogicalCoords(e.clientX, e.clientY);
      this.pointer.x = pos.x;
      this.pointer.y = pos.y;
      for (const cb of this.onPointerMoveCallbacks) cb(pos.x, pos.y, e);
    });

    window.addEventListener('pointerup', (e) => {
      if (!this.pointer.isDown) return;
      const pos = this._toLogicalCoords(e.clientX, e.clientY);
      this.pointer.isDown = false;
      for (const cb of this.onPointerUpCallbacks) cb(pos.x, pos.y, e);
    });
  }

  onPointerDown(cb) {
    this.onPointerDownCallbacks.push(cb);
  }

  onPointerMove(cb) {
    this.onPointerMoveCallbacks.push(cb);
  }

  onPointerUp(cb) {
    this.onPointerUpCallbacks.push(cb);
  }

  onKeyDown(cb) {
    this.onKeyDownCallbacks.push(cb);
  }
}
