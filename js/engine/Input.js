/**
 * Handles keyboard and pointer input, translating pointer coordinates
 * into logical canvas space (960x540).
 * Prevents stuck keys/pointers on window blur, visibility change, or pointercancel.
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

  /**
   * @param {string} code
   * @returns {boolean}
   */
  isKeyDown(code) {
    return this.keys.has(code);
  }

  _toLogicalCoords(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return { x: 0, y: 0 };
    }
    const scaleX = this.logicalWidth / rect.width;
    const scaleY = this.logicalHeight / rect.height;
    return {
      x: Math.max(0, Math.min(this.logicalWidth, (clientX - rect.left) * scaleX)),
      y: Math.max(0, Math.min(this.logicalHeight, (clientY - rect.top) * scaleY)),
    };
  }

  _releaseAllInputs() {
    this.keys.clear();
    if (this.pointer.isDown) {
      this.pointer.isDown = false;
      for (const cb of this.onPointerUpCallbacks) cb(this.pointer.x, this.pointer.y, null);
    }
  }

  _bindEvents() {
    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Tab'].includes(e.code)) {
        e.preventDefault();
      }
      this.keys.add(e.code);
      for (const cb of this.onKeyDownCallbacks) cb(e.code, e);
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener('blur', () => this._releaseAllInputs());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this._releaseAllInputs();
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

    const handlePointerEnd = (e) => {
      if (!this.pointer.isDown) return;
      const pos = this._toLogicalCoords(e.clientX, e.clientY);
      this.pointer.isDown = false;
      for (const cb of this.onPointerUpCallbacks) cb(pos.x, pos.y, e);
    };

    window.addEventListener('pointerup', handlePointerEnd);
    window.addEventListener('pointercancel', handlePointerEnd);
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
