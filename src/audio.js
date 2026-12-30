const AUDIO_STORAGE_KEY = 'hillside_paddy_sluices_audio';

/**
 * Web Audio API sound & ambient monsoon music manager with localStorage persistence.
 */
export class SoundManager {
  constructor() {
    const saved = this._loadPrefs();
    this.enabled = saved.enabled;
    this.volume = saved.volume;
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.musicStarted = false;
    this.musicTimer = null;
  }

  _loadPrefs() {
    try {
      const raw = localStorage.getItem(AUDIO_STORAGE_KEY);
      if (!raw) return { enabled: true, volume: 0.7 };
      const parsed = JSON.parse(raw);
      return {
        enabled: parsed.enabled !== false,
        volume: typeof parsed.volume === 'number' ? Math.max(0, Math.min(1, parsed.volume)) : 0.7,
      };
    } catch {
      return { enabled: true, volume: 0.7 };
    }
  }

  _savePrefs() {
    try {
      localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify({ enabled: this.enabled, volume: this.volume }));
    } catch {
      // Ignore storage errors
    }
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.enabled ? this.volume : 0;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.22;
      this.musicGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.musicStarted) {
      this._startMonsoonMusic();
    }
    return this.ctx;
  }

  _startMonsoonMusic() {
    this.musicStarted = true;
    const notes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
    let step = 0;

    const playNote = () => {
      if (!this.ctx || !this.musicGain) return;
      if (this.enabled && this.ctx.state === 'running') {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(notes[step % notes.length], now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.08, now + 0.4);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 2.2);
        osc.connect(gain);
        gain.connect(this.musicGain);
        osc.start(now);
        osc.stop(now + 2.3);
        step += 1;
      }
    };

    playNote();
    this.musicTimer = setInterval(playNote, 2400);
  }

  setPaused(paused) {
    if (!this.musicGain || !this.ctx) return;
    this.musicGain.gain.setTargetAtTime(paused ? 0.04 : 0.22, this.ctx.currentTime, 0.15);
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.enabled ? this.volume : 0, this.ctx.currentTime, 0.05);
    }
    this._savePrefs();
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.enabled ? this.volume : 0, this.ctx.currentTime, 0.05);
    }
    this._savePrefs();
    if (this.enabled) {
      this.playClick();
    }
    return this.enabled;
  }

  _playTone(freqStart, freqEnd, duration, type = 'sine', vol = 0.1) {
    const ctx = this._ensureContext();
    if (!ctx || !this.enabled || !this.masterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
    }
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this._playTone(520, 320, 0.08, 'sine', 0.1);
  }

  playHover() {
    this._playTone(660, 660, 0.045, 'triangle', 0.03);
  }

  playPrismRotate() {
    this._playTone(587.33, 880, 0.14, 'triangle', 0.12);
  }

  playPeriscope() {
    this._playTone(392, 523.25, 0.18, 'sine', 0.09);
  }

  playWaterSplash() {
    this._playTone(280, 140, 0.16, 'sine', 0.08);
  }

  playSentryAlert() {
    this._playTone(220, 110, 0.28, 'sawtooth', 0.12);
  }

  playLevelComplete() {
    this._playTone(523.25, 659.25, 0.18, 'triangle', 0.12);
    setTimeout(() => this._playTone(659.25, 783.99, 0.25, 'triangle', 0.12), 140);
  }
}
