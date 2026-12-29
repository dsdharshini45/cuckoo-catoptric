import { level1 } from '../../levels/level1.js';
import { level2 } from '../../levels/level2.js';

/**
 * Manages level definitions and deep-clones level data on load
 * so resets always restore the original state.
 */
export class LevelManager {
  constructor() {
    this.levels = [level1, level2];
    this.currentIndex = 0;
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
