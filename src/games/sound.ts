// Lightweight synthesized retro feedback using Web Audio API (off by default).

class SoundFX {
  private ctx: AudioContext | null = null;
  public enabled = false;

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public tone(freq: number, durationSec = 0.055, type: OscillatorType = 'triangle', gainPeak = 0.06): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.01);
  }

  public jump(): void {
    this.tone(420, 0.07, 'square', 0.035);
  }

  public slide(): void {
    this.tone(310, 0.04, 'sine', 0.04);
  }

  public merge(): void {
    this.tone(520, 0.065, 'triangle', 0.05);
  }

  public capture(): void {
    this.tone(240, 0.06, 'triangle', 0.05);
  }

  public win(): void {
    this.tone(523.25, 0.08, 'triangle', 0.05);
    setTimeout(() => this.tone(659.25, 0.09, 'triangle', 0.05), 70);
    setTimeout(() => this.tone(783.99, 0.14, 'triangle', 0.05), 145);
  }

  public bonk(): void {
    this.tone(145, 0.14, 'sawtooth', 0.045);
  }
}

export const soundFx = new SoundFX();
