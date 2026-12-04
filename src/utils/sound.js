class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  ensureContext() {
    if (!this.enabled || typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  tone(freq, endFreq, duration, type = "square", gainPeak = 0.06) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  paddleHit() {
    this.tone(240, 360, 0.07, "triangle", 0.06);
  }

  wallHit() {
    this.tone(160, 140, 0.05, "square", 0.03);
  }

  brickBreak(combo = 1) {
    const boost = Math.min(combo - 1, 8) * 35;
    this.tone(380 + boost, 680 + boost, 0.11, "sawtooth", 0.055);
  }

  powerup() {
    this.tone(520, 880, 0.16, "triangle", 0.07);
  }

  lifeLost() {
    this.tone(220, 75, 0.28, "sawtooth", 0.07);
  }
}

export const sfx = new SoundEngine();