/**
 * 100% procedural Web Audio API sound engine.
 * Remains strictly silent until explicit user activation and can be muted/disabled at any time.
 */
class NexusAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientOscA: OscillatorNode | null = null;
  private ambientOscB: OscillatorNode | null = null;
  private ambientGain: GainNode | null = null;
  private enabled = false;
  private volume = 0.35;

  private ensureContext(): boolean {
    if (typeof window === 'undefined') {
      return false;
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      return false;
    }
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.enabled ? this.volume : 0;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return true;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (next) {
      if (!this.ensureContext()) {
        return;
      }
      this.startAmbientPad();
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.08);
      }
      this.playTone(523.25, 0.08, 'sine', 0.14);
    } else {
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.06);
      }
      this.stopAmbientPad();
    }
  }

  public setVolume(nextVolume: number): void {
    this.volume = Math.max(0, Math.min(1, nextVolume));
    if (this.masterGain && this.ctx && this.enabled) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
  }

  private startAmbientPad(): void {
    if (!this.ctx || !this.masterGain || this.ambientOscA) {
      return;
    }
    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.value = 0.06;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;

    this.ambientOscA = this.ctx.createOscillator();
    this.ambientOscA.type = 'sine';
    this.ambientOscA.frequency.value = 65.41; // C2

    this.ambientOscB = this.ctx.createOscillator();
    this.ambientOscB.type = 'triangle';
    this.ambientOscB.frequency.value = 98.0; // G2

    this.ambientOscA.connect(filter);
    this.ambientOscB.connect(filter);
    filter.connect(this.ambientGain);
    this.ambientGain.connect(this.masterGain);

    this.ambientOscA.start();
    this.ambientOscB.start();
  }

  private stopAmbientPad(): void {
    try {
      this.ambientOscA?.stop();
      this.ambientOscB?.stop();
      this.ambientOscA?.disconnect();
      this.ambientOscB?.disconnect();
      this.ambientGain?.disconnect();
    } catch {
      // Ignore already-stopped oscillator errors
    }
    this.ambientOscA = null;
    this.ambientOscB = null;
    this.ambientGain = null;
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType,
    peakGain: number,
    endFreq?: number,
  ): void {
    if (!this.enabled || !this.ctx || !this.masterGain) {
      return;
    }
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public playUiClick(): void {
    this.playTone(680, 0.05, 'triangle', 0.08, 420);
  }

  public playPortalTransition(): void {
    this.playTone(220, 0.28, 'sine', 0.14, 440);
  }

  public playVehicleToggle(active: boolean): void {
    this.playTone(active ? 340 : 260, 0.09, 'sine', 0.12, active ? 510 : 190);
  }

  public playEvPowerSweep(): void {
    this.playTone(130, 0.35, 'sawtooth', 0.05, 390);
  }

  public dispose(): void {
    this.stopAmbientPad();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
    }
  }
}

export const audioEngine = new NexusAudioEngine();
