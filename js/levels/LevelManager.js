import { level1 } from '../../levels/level1.js';
import { level2 } from '../../levels/level2.js';
import { level3 } from '../../levels/level3.js';
import { level4 } from '../../levels/level4.js';
import { level5 } from '../../levels/level5.js';

/**
 * Manages the 5 playable level definitions and deep-clones level data on load
 * so resets always restore the original state.
 */
export class LevelManager {
  constructor() {
    this.levels = [level1, level2, level3, level4, level5];
    this.currentIndex = 0;
  }

  get totalLevels() {
    return this.levels.length;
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
