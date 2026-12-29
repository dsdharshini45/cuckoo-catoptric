import { Input } from './Input.js';
import { Renderer } from './Renderer.js';
import { traceBeam } from './Physics.js';

export const GameState = {
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  LEVEL_COMPLETE: 'LEVEL_COMPLETE',
};

/**
 * Core game engine managing the loop, state, input, and level progression.
 */
export class Game {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {import('../levels/LevelManager.js').LevelManager} levelManager
   * @param {object} ui
   */
  constructor(canvas, levelManager, ui) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = canvas.width;
    this.height = canvas.height;

    this.levelManager = levelManager;
    this.ui = ui;

    this.input = new Input(canvas, this.width, this.height);
    this.renderer = new Renderer(this.ctx, this.width, this.height);

    this.state = GameState.MENU;
    this.currentLevel = null;
    this.selectedMirror = null;
    this.beamResult = { points: [], hitTarget: false };

    this._lastTime = 0;
    this._rafId = null;
  }

  init() {
    this._bindInput();
    this._bindUI();
    this.loadLevel(0);
    this.setState(GameState.MENU);
    this._lastTime = performance.now();
    this._rafId = requestAnimationFrame((t) => this._loop(t));
  }

  loadLevel(index) {
    this.currentLevel = this.levelManager.getLevel(index);
    this.selectedMirror = null;
    this.ui.levelIndicator.textContent = `Level ${index + 1}: ${this.currentLevel.name}`;
    this._recalculateBeam();
  }

  setState(newState) {
    this.state = newState;
    const { overlay, overlayTitle, overlaySubtitle, btnPrimary, btnPause } = this.ui;

    if (newState === GameState.MENU) {
      overlayTitle.textContent = 'G0817 : Cuckoo Catoptric';
      overlaySubtitle.textContent = 'Click and drag near a mirror to rotate it. Guide the light beam to the chime.';
      btnPrimary.textContent = 'Start Game';
      overlay.classList.remove('hidden');
    } else if (newState === GameState.PAUSED) {
      overlayTitle.textContent = 'Paused';
      overlaySubtitle.textContent = 'Take a breath. The cuckoo awaits.';
      btnPrimary.textContent = 'Resume';
      overlay.classList.remove('hidden');
      btnPause.textContent = 'Resume';
    } else if (newState === GameState.LEVEL_COMPLETE) {
      const hasNext = this.levelManager.hasNextLevel();
      overlayTitle.textContent = 'Chime Lit!';
      overlaySubtitle.textContent = hasNext
        ? 'The cuckoo sings! Ready for the next chamber?'
        : 'All chambers illuminated! You mastered Cuckoo Catoptric.';
      btnPrimary.textContent = hasNext ? 'Next Level' : 'Play Again';
      overlay.classList.remove('hidden');
    } else {
      overlay.classList.add('hidden');
      btnPause.textContent = 'Pause';
    }
  }

  _bindUI() {
    this.ui.btnPrimary.addEventListener('click', () => {
      if (this.state === GameState.MENU || this.state === GameState.PAUSED) {
        this.setState(GameState.PLAYING);
      } else if (this.state === GameState.LEVEL_COMPLETE) {
        if (this.levelManager.hasNextLevel()) {
          this.levelManager.nextLevel();
        } else {
          this.levelManager.resetToFirst();
        }
        this.loadLevel(this.levelManager.currentIndex);
        this.setState(GameState.PLAYING);
      }
    });

    this.ui.btnPause.addEventListener('click', () => {
      if (this.state === GameState.PLAYING) this.setState(GameState.PAUSED);
      else if (this.state === GameState.PAUSED) this.setState(GameState.PLAYING);
    });

    this.ui.btnReset.addEventListener('click', () => {
      this.loadLevel(this.levelManager.currentIndex);
      if (this.state !== GameState.MENU) this.setState(GameState.PLAYING);
    });
  }

  _bindInput() {
    this.input.onPointerDown((x, y) => {
      if (this.state !== GameState.PLAYING || !this.currentLevel) return;
      this.selectedMirror = this._findNearestMirror(x, y, 60);
    });

    this.input.onPointerMove((x, y) => {
      if (this.state !== GameState.PLAYING || !this.selectedMirror) return;
      this.selectedMirror.angle = Math.atan2(y - this.selectedMirror.y, x - this.selectedMirror.x);
      this._recalculateBeam();
    });

    this.input.onPointerUp(() => {
      if (this.selectedMirror) {
        this.selectedMirror = null;
        if (this.beamResult.hitTarget && this.state === GameState.PLAYING) {
          this.setState(GameState.LEVEL_COMPLETE);
        }
      }
    });

    this.input.onKeyDown((code) => {
      if (code === 'KeyP') {
        if (this.state === GameState.PLAYING) this.setState(GameState.PAUSED);
        else if (this.state === GameState.PAUSED) this.setState(GameState.PLAYING);
      } else if (code === 'KeyR' && this.state === GameState.PLAYING) {
        this.loadLevel(this.levelManager.currentIndex);
      }
    });
  }

  _findNearestMirror(x, y, maxDist) {
    let best = null;
    let bestDist = maxDist;
    for (const m of this.currentLevel.mirrors) {
      const d = Math.hypot(x - m.x, y - m.y);
      if (d < bestDist) {
        bestDist = d;
        best = m;
      }
    }
    return best;
  }

  _recalculateBeam() {
    if (!this.currentLevel) return;
    const { emitter, mirrors, walls, target } = this.currentLevel;
    this.beamResult = traceBeam(emitter, mirrors, walls, target);
  }

  _loop(timestamp) {
    const dt = Math.min((timestamp - this._lastTime) / 1000, 0.1);
    this._lastTime = timestamp;

    this._update(dt);
    this._render();

    this._rafId = requestAnimationFrame((t) => this._loop(t));
  }

  _update(_dt) {
    // Reserved for animations, timers, and future entity updates
  }

  _render() {
    this.renderer.clear();
    if (!this.currentLevel) return;

    const { emitter, mirrors, walls, target } = this.currentLevel;
    this.renderer.drawWalls(walls);
    this.renderer.drawBeam(this.beamResult.points);
    this.renderer.drawMirrors(mirrors, this.selectedMirror);
    this.renderer.drawEmitter(emitter);
    this.renderer.drawTarget(target, this.beamResult.hitTarget);
  }
}
