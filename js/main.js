import { Game } from './engine/Game.js';
import { LevelManager } from './levels/LevelManager.js';

/**
 * Application entry point.
 * Waits for DOMContentLoaded, wires UI elements, and initializes the game.
 */
function bootstrap() {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) {
    console.error('Game canvas element #game-canvas not found.');
    return;
  }

  const ui = {
    levelIndicator: document.getElementById('level-indicator'),
    timerIndicator: document.getElementById('timer-indicator'),
    scoreIndicator: document.getElementById('score-indicator'),
    comboIndicator: document.getElementById('combo-indicator'),
    receiverIndicator: document.getElementById('receiver-indicator'),
    objectiveText: document.getElementById('objective-text'),
    btnReset: document.getElementById('btn-reset'),
    btnPause: document.getElementById('btn-pause'),
    btnMusicMute: document.getElementById('btn-music-mute'),
    musicVolume: document.getElementById('music-volume'),
    btnSfxMute: document.getElementById('btn-sfx-mute'),
    sfxVolume: document.getElementById('sfx-volume'),
    overlay: document.getElementById('overlay'),
    overlayTitle: document.getElementById('overlay-title'),
    overlaySubtitle: document.getElementById('overlay-subtitle'),
    overlayBody: document.getElementById('overlay-body'),
    overlayActions: document.getElementById('overlay-actions'),
    btnPrimary: document.getElementById('btn-primary'),
  };

  const levelManager = new LevelManager();
  const game = new Game(canvas, levelManager, ui);
  game.init();
}

window.addEventListener('DOMContentLoaded', bootstrap);
