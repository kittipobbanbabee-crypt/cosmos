'use client';

class SpaceAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneOscs: OscillatorNode[] = [];
  private isPlaying = false;

  public toggle(enable: boolean): boolean {
    if (typeof window === 'undefined') return false;

    if (enable) {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.0;
        this.masterGain.connect(this.ctx.destination);

        // Lowpass filter for warm cinematic deep-space pad
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 280;
        filter.Q.value = 1.2;
        filter.connect(this.masterGain);

        const freqs = [55, 82.41, 110.2, 164.81]; // A1, E2, A2 shimmer, E3
        freqs.forEach((f, idx) => {
          const osc = this.ctx!.createOscillator();
          const oscGain = this.ctx!.createGain();
          osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
          osc.frequency.value = f;
          oscGain.gain.value = idx === 0 ? 0.24 : idx === 1 ? 0.14 : 0.06;

          // Gentle LFO breathing
          const lfo = this.ctx!.createOscillator();
          const lfoGain = this.ctx!.createGain();
          lfo.frequency.value = 0.07 + idx * 0.025;
          lfoGain.gain.value = oscGain.gain.value * 0.35;
          lfo.connect(lfoGain);
          lfoGain.connect(oscGain.gain);
          lfo.start();

          osc.connect(oscGain);
          oscGain.connect(filter);
          osc.start();
          this.droneOscs.push(osc);
        });
      }

      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      if (this.masterGain) {
        this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.masterGain.gain.linearRampToValueAtTime(0.22, this.ctx.currentTime + 0.8);
      }
      this.isPlaying = true;
      return true;
    } else {
      if (this.ctx && this.masterGain) {
        this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.masterGain.gain.linearRampToValueAtTime(0.0, this.ctx.currentTime + 0.5);
      }
      this.isPlaying = false;
      return false;
    }
  }

  public playSelectChime() {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, now);
    osc.frequency.exponentialRampToValueAtTime(792, now + 0.25);
    gain.gain.setValueAtTime(0.0, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.6);
  }
}

export const spaceAudio = new SpaceAudioEngine();
