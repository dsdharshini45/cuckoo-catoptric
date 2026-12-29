/**
 * Procedural Web Audio API manager for background music and sound effects.
 * Starts audio only after valid user interaction to comply with browser autoplay policies.
 */
export class AudioManager {
  constructor() {
    this.ctx = null;
    this.musicGain = null;
    this.sfxGain = null;

    this.musicMuted = false;
    this.sfxMuted = false;
    this.musicVolume = 0.35;
    this.sfxVolume = 0.6;

    this._musicStarted = false;
    this._musicInterval = null;
    this._lastReflectTime = 0;
  }

  /**
   * Initializes or resumes the AudioContext on valid user gesture.
   */
  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
      this._applyGains();
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (!this._musicStarted) {
      this._startMusicLoop();
    }
  }

  _applyGains() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.musicGain.gain.setTargetAtTime(this.musicMuted ? 0 : this.musicVolume, now, 0.05);
    this.sfxGain.gain.setTargetAtTime(this.sfxMuted ? 0 : this.sfxVolume, now, 0.02);
  }

  setMusicMuted(muted) {
    this.musicMuted = muted;
    this._applyGains();
  }

  setSfxMuted(muted) {
    this.sfxMuted = muted;
    this._applyGains();
  }

  setMusicVolume(vol) {
    this.musicVolume = Math.max(0, Math.min(1, vol));
    this._applyGains();
  }

  setSfxVolume(vol) {
    this.sfxVolume = Math.max(0, Math.min(1, vol));
    this._applyGains();
  }

  _startMusicLoop() {
    if (!this.ctx || this._musicStarted) return;
    this._musicStarted = true;

    // Gentle clockwork arpeggio notes (Hz)
    const notes = [220, 277.18, 329.63, 440, 329.63, 277.18];
    let step = 0;

    this._musicInterval = setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || this.musicMuted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(notes[step % notes.length], now);

      env.gain.setValueAtTime(0.001, now);
      env.gain.exponentialRampToValueAtTime(0.08, now + 0.05);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

      osc.connect(env);
      env.connect(this.musicGain);

      osc.start(now);
      osc.stop(now + 0.6);
      step += 1;
    }, 650);
  }

  playReflect() {
    if (!this.ctx || this.ctx.state !== 'running' || this.sfxMuted) return;
    const nowMs = performance.now();
    // Throttle to prevent overlapping/repeated sounds during continuous dragging
    if (nowMs - this._lastReflectTime < 140) return;
    this._lastReflectTime = nowMs;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);

    env.gain.setValueAtTime(0.001, now);
    env.gain.exponentialRampToValueAtTime(0.12, now + 0.01);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  playReceiverActivate() {
    if (!this.ctx || this.ctx.state !== 'running' || this.sfxMuted) return;
    const now = this.ctx.currentTime;
    const freqs = [523.25, 659.25]; // C5 -> E5 chime

    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      const start = now + idx * 0.08;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, start);

      env.gain.setValueAtTime(0.001, start);
      env.gain.exponentialRampToValueAtTime(0.2, start + 0.02);
      env.gain.exponentialRampToValueAtTime(0.001, start + 0.35);

      osc.connect(env);
      env.connect(this.sfxGain);
      osc.start(start);
      osc.stop(start + 0.36);
    });
  }

  playLevelComplete() {
    if (!this.ctx || this.ctx.state !== 'running' || this.sfxMuted) return;
    const now = this.ctx.currentTime;
    const freqs = [523.25, 659.25, 783.99, 1046.5]; // C5-E5-G5-C6

    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      const start = now + idx * 0.09;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, start);

      env.gain.setValueAtTime(0.001, start);
      env.gain.exponentialRampToValueAtTime(0.22, start + 0.02);
      env.gain.exponentialRampToValueAtTime(0.001, start + 0.45);

      osc.connect(env);
      env.connect(this.sfxGain);
      osc.start(start);
      osc.stop(start + 0.46);
    });
  }
}
