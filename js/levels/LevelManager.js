import { level1 } from '../../levels/level1.js';
import { level2 } from '../../levels/level2.js';
import { level3 } from '../../levels/level3.js';
import { level4 } from '../../levels/level4.js';
import { level5 } from '../../levels/level5.js';

const STORAGE_KEY = 'cuckoo_catoptric_save_v1';

/**
 * Manages the 5 playable level definitions, unlocking progression,
 * and safe localStorage persistence.
 */
export class LevelManager {
  constructor() {
    this.levels = [level1, level2, level3, level4, level5];
    this.currentIndex = 0;
    this.progress = this._loadProgress();
  }

  get totalLevels() {
    return this.levels.length;
  }

  get highScore() {
    return this.progress.highScore;
  }

  _defaultProgress() {
    return {
      unlockedLevel: 0,
      completedLevels: [],
      highScore: 0,
    };
  }

  _loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return this._defaultProgress();
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return this._defaultProgress();

      const unlockedLevel = Number.isInteger(parsed.unlockedLevel)
        ? Math.max(0, Math.min(this.levels.length - 1, parsed.unlockedLevel))
        : 0;

      const completedLevels = Array.isArray(parsed.completedLevels)
        ? parsed.completedLevels.filter((n) => Number.isInteger(n) && n >= 0 && n < this.levels.length)
        : [];

      const highScore = typeof parsed.highScore === 'number' && Number.isFinite(parsed.highScore) && parsed.highScore >= 0
        ? Math.floor(parsed.highScore)
        : 0;

      return { unlockedLevel, completedLevels, highScore };
    } catch {
      return this._defaultProgress();
    }
  }

  _saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
    } catch {
      // Ignore storage quota or privacy-mode errors gracefully
    }
  }

  isLevelUnlocked(index) {
    return index >= 0 && index <= this.progress.unlockedLevel;
  }

  isLevelCompleted(index) {
    return this.progress.completedLevels.includes(index);
  }

  completeLevel(index, score) {
    if (!this.progress.completedLevels.includes(index)) {
      this.progress.completedLevels.push(index);
    }
    if (index + 1 < this.levels.length && index + 1 > this.progress.unlockedLevel) {
      this.progress.unlockedLevel = index + 1;
    }
    if (score > this.progress.highScore) {
      this.progress.highScore = score;
    }
    this._saveProgress();
  }

  getLevel(index) {
    this.currentIndex = Math.max(0, Math.min(index, this.levels.length - 1));
    return structuredClone(this.levels[this.currentIndex]);
  }

  hasNextLevel() {
    return this.currentIndex < this.levels.length - 1;
  }

  nextLevel() {
    if (this.hasNextLevel()) {
      this.currentIndex += 1;
    }
    return this.currentIndex;
  }

  resetToFirst() {
    this.currentIndex = 0;
    return this.currentIndex;
  }
}
