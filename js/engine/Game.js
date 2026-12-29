import { Input } from './Input.js';
import { Renderer } from './Renderer.js';
import { traceSunlight } from './Physics.js';
import { AudioManager } from './AudioManager.js';

export const GameState = {
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  LEVEL_COMPLETE: 'LEVEL_COMPLETE',
  GAME_OVER: 'GAME_OVER',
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
    this.audio = new AudioManager();

    this.state = GameState.MENU;
    this.currentLevel = null;
    this.selectedMirror = null;
    this.isDraggingMirror = false;
    this._lastPointerAngle = 0;
    this.tiltSpeed = 1.8; // radians per second for keyboard tilting
    this.timeRemaining = 45;
    this.bonusFlashTimer = 0;
    this.score = 0;
    this.combo = 0;
    this.beamResult = { rays: [], hitReceiverIndices: new Set(), allReceiversHit: false };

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
    this.selectedMirror = this.currentLevel.mirrors[0] || null;
    this.isDraggingMirror = false;
    this.timeRemaining = this.currentLevel.timeLimit ?? 45;
    this.bonusFlashTimer = 0;
    this.ui.levelIndicator.textContent = `Level ${index + 1}: ${this.currentLevel.name}`;
    if (this.ui.objectiveText) {
      if (this.currentLevel.objective) {
        this.ui.objectiveText.textContent = this.currentLevel.objective;
      } else {
        const count = this.currentLevel.receivers.length;
        this.ui.objectiveText.textContent = `Objective: Reflect sunlight into ${count === 1 ? 'the solar receiver' : `all ${count} solar receivers`}`;
      }
    }
    this._recalculateBeam();
    this._updateTimerUI();
    this._updateScoreUI();
    this._updateReceiverUI();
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
      this.audio.playLevelComplete();
      const hasNext = this.levelManager.hasNextLevel();
      if (hasNext) {
        overlayTitle.textContent = 'Chime Lit!';
        overlaySubtitle.textContent = 'The cuckoo sings! Ready for the next chamber?';
        btnPrimary.textContent = 'Next Level';
      } else {
        overlayTitle.textContent = 'Grandmaster of Catoptrics!';
        overlaySubtitle.textContent = `All 5 chambers illuminated! Final Score: ${this.score} • The Great Clock chimes in harmony.`;
        btnPrimary.textContent = 'Play Again';
      }
      overlay.classList.remove('hidden');
    } else if (newState === GameState.GAME_OVER) {
      overlayTitle.textContent = "Time's Up!";
      overlaySubtitle.textContent = 'The cuckoo’s light faded before all solar receivers were activated.';
      btnPrimary.textContent = 'Retry Level';
      overlay.classList.remove('hidden');
    } else {
      overlay.classList.add('hidden');
      btnPause.textContent = 'Pause';
    }
  }

  _bindUI() {
    this.ui.btnPrimary.addEventListener('click', () => {
      this.audio.unlock();
      if (this.state === GameState.MENU || this.state === GameState.PAUSED) {
        this.setState(GameState.PLAYING);
      } else if (newState === GameState.LEVEL_COMPLETE) {
        if (this.levelManager.hasNextLevel()) {
          this.levelManager.nextLevel();
        } else {
          this.levelManager.resetToFirst();
        }
        this.loadLevel(this.levelManager.currentIndex);
        this.setState(GameState.PLAYING);
      } else if (this.state === GameState.GAME_OVER) {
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

    if (this.ui.btnMusicMute) {
      this.ui.btnMusicMute.addEventListener('click', () => {
        this.audio.unlock();
        const next = !this.audio.musicMuted;
        this.audio.setMusicMuted(next);
        this.ui.btnMusicMute.textContent = next ? 'Music: Off' : 'Music: On';
      });
    }

    if (this.ui.musicVolume) {
      this.ui.musicVolume.addEventListener('input', (e) => {
        this.audio.unlock();
        this.audio.setMusicVolume(parseFloat(e.target.value));
      });
    }

    if (this.ui.btnSfxMute) {
      this.ui.btnSfxMute.addEventListener('click', () => {
        this.audio.unlock();
        const next = !this.audio.sfxMuted;
        this.audio.setSfxMuted(next);
        this.ui.btnSfxMute.textContent = next ? 'SFX: Off' : 'SFX: On';
      });
    }

    if (this.ui.sfxVolume) {
      this.ui.sfxVolume.addEventListener('input', (e) => {
        this.audio.unlock();
        this.audio.setSfxVolume(parseFloat(e.target.value));
      });
    }
  }

  _bindInput() {
    this.input.onPointerDown((x, y) => {
      if (this.state !== GameState.PLAYING || !this.currentLevel) return;
      const hit = this._findNearestMirror(x, y, 60);
      if (hit) {
        this.selectedMirror = hit;
        this.isDraggingMirror = true;
        this._lastPointerAngle = Math.atan2(y - hit.y, x - hit.x);
      }
    });

    this.input.onPointerMove((x, y) => {
      if (this.state !== GameState.PLAYING || !this.isDraggingMirror || !this.selectedMirror) return;
      const currentAngle = Math.atan2(y - this.selectedMirror.y, x - this.selectedMirror.x);
      let delta = currentAngle - this._lastPointerAngle;
      // Unwrap delta across +-PI to prevent uncontrolled jumps
      if (delta > Math.PI) delta -= Math.PI * 2;
      if (delta < -Math.PI) delta += Math.PI * 2;
      this._lastPointerAngle = currentAngle;
      this._setMirrorAngle(this.selectedMirror, this.selectedMirror.angle + delta);
    });

    this.input.onPointerUp(() => {
      if (this.isDraggingMirror) {
        this.isDraggingMirror = false;
        if (this.beamResult.allReceiversHit && this.state === GameState.PLAYING) {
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
      } else if (code === 'Tab' && this.state === GameState.PLAYING) {
        this._cycleMirror();
      }
    });
  }

  _cycleMirror() {
    if (!this.currentLevel || this.currentLevel.mirrors.length === 0) return;
    const mirrors = this.currentLevel.mirrors;
    const idx = mirrors.indexOf(this.selectedMirror);
    this.selectedMirror = mirrors[(idx + 1) % mirrors.length];
  }

  _setMirrorAngle(mirror, angle) {
    const minAngle = mirror.minAngle ?? -Math.PI * 0.75;
    const maxAngle = mirror.maxAngle ?? Math.PI * 0.75;
    const clamped = Math.max(minAngle, Math.min(maxAngle, angle));
    if (Math.abs(clamped - mirror.angle) > 0.01) {
      this.audio.playReflect();
    }
    mirror.angle = clamped;
    this._recalculateBeam();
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
    const { emitter, mirrors, walls, receivers, rayCount, spreadWidth, maxBounces, pendulums, gears, weights } = this.currentLevel;
    this.beamResult = traceSunlight(
      emitter,
      mirrors,
      walls,
      receivers,
      rayCount ?? 5,
      spreadWidth ?? 20,
      maxBounces ?? 6,
      pendulums ?? [],
      gears ?? [],
      weights ?? []
    );

    let newlyActivated = 0;
    for (let i = 0; i < receivers.length; i++) {
      const isHit = this.beamResult.hitReceiverIndices.has(i);
      if (isHit && !receivers[i].rewarded) {
        receivers[i].rewarded = true;
        newlyActivated += 1;
        this.renderer.spawnActivationBurst(receivers[i].x, receivers[i].y);
      }
      receivers[i].active = isHit;
    }

    if (newlyActivated > 0 && this.state === GameState.PLAYING) {
      this.audio.playReceiverActivate();
      this.combo += newlyActivated;
      this.score += newlyActivated * 100 * this.combo;
      this.timeRemaining += newlyActivated * 5;
      this.bonusFlashTimer = 1.0;
      this._updateTimerUI();
      this._updateScoreUI(true);
    }
    this._updateReceiverUI();
  }

  _updateScoreUI(animate = false) {
    if (this.ui.scoreIndicator) {
      this.ui.scoreIndicator.textContent = `Score: ${this.score}`;
      if (animate) this._triggerPop(this.ui.scoreIndicator);
    }
    if (this.ui.comboIndicator) {
      this.ui.comboIndicator.textContent = `Combo: x${Math.max(1, this.combo)}`;
      if (animate) this._triggerPop(this.ui.comboIndicator);
    }
  }

  _triggerPop(el) {
    el.classList.remove('pop');
    void el.offsetWidth; // Force reflow to restart animation
    el.classList.add('pop');
  }

  _updateReceiverUI() {
    if (!this.ui.receiverIndicator || !this.currentLevel) return;
    const total = this.currentLevel.receivers.length;
    const active = this.beamResult.hitReceiverIndices.size;
    this.ui.receiverIndicator.textContent = `Receivers: ${active}/${total}`;
  }

  _updateTimerUI() {
    const el = this.ui.timerIndicator;
    if (!el) return;
    const secs = Math.max(0, Math.ceil(this.timeRemaining));
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    el.textContent = `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
    el.classList.toggle('low', secs <= 10);
    el.classList.toggle('bonus', this.bonusFlashTimer > 0);
  }

  _loop(timestamp) {
    const dt = Math.min((timestamp - this._lastTime) / 1000, 0.1);
    this._lastTime = timestamp;

    this._update(dt);
    this._render();

    this._rafId = requestAnimationFrame((t) => this._loop(t));
  }

  _update(dt) {
    this.renderer.update(dt);

    if (this.state !== GameState.PLAYING) return;

    // Countdown timer (pauses automatically when not PLAYING)
    this.timeRemaining -= dt;
    if (this.bonusFlashTimer > 0) {
      this.bonusFlashTimer = Math.max(0, this.bonusFlashTimer - dt);
    }
    this._updateTimerUI();

    if (this.timeRemaining <= 0) {
      this.timeRemaining = 0;
      this._updateTimerUI();
      this.setState(GameState.GAME_OVER);
      return;
    }

    // Update swinging pendulums and moving cuckoo weights if present
    const pendulums = this.currentLevel?.pendulums;
    const weights = this.currentLevel?.weights;
    let hasDynamicObstacles = false;
    const t = this.renderer.environment.time;

    if (pendulums && pendulums.length > 0) {
      hasDynamicObstacles = true;
      for (const p of pendulums) {
        const angle = p.maxAngle * Math.sin(t * p.speed + (p.phase ?? 0));
        p.bobX = p.pivotX + Math.sin(angle) * p.length;
        p.bobY = p.pivotY + Math.cos(angle) * p.length;
      }
    }

    if (weights && weights.length > 0) {
      hasDynamicObstacles = true;
      for (const w of weights) {
        w.currentY = w.baseY + w.amplitude * Math.sin(t * w.speed + (w.phase ?? 0));
      }
    }

    if (hasDynamicObstacles) {
      this._recalculateBeam();
      if (this.beamResult.allReceiversHit) {
        this.setState(GameState.LEVEL_COMPLETE);
        return;
      }
    }

    if (this.selectedMirror && !this.isDraggingMirror) {
      let dir = 0;
      if (this.input.isKeyDown('ArrowLeft') || this.input.isKeyDown('ArrowUp')) dir -= 1;
      if (this.input.isKeyDown('ArrowRight') || this.input.isKeyDown('ArrowDown')) dir += 1;

      if (dir !== 0) {
        this._setMirrorAngle(this.selectedMirror, this.selectedMirror.angle + dir * this.tiltSpeed * dt);
        if (this.beamResult.allReceiversHit) {
          this.setState(GameState.LEVEL_COMPLETE);
        }
      }
    }
  }

  _render() {
    this.renderer.clear();
    if (!this.currentLevel) return;

    const { emitter, mirrors, walls, receivers, pendulums, gears, weights } = this.currentLevel;
    this.renderer.drawWalls(walls);
    this.renderer.drawObstacleGears(gears);
    this.renderer.drawCuckooWeights(weights);
    this.renderer.drawPendulums(pendulums);
    this.renderer.drawBeam(this.beamResult.rays);
    this.renderer.drawMirrors(mirrors, this.selectedMirror, this.beamResult.allReceiversHit);
    this.renderer.drawEmitter(emitter);
    this.renderer.drawReceivers(receivers);
    this.renderer.drawParticles();
  }
}
