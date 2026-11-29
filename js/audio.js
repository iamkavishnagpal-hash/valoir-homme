/**
 * VALOIR // HOMME — Atmospheric Runway Soundscape & Tactile Audio Engine
 * Pure Web Audio API synthesis — 432Hz ambient drone + analog tactile micro-interactions.
 * Zero external audio file dependencies.
 */

class LuxuryAudioEngine {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.droneGain = null;
    this.oscillators = [];
    this.isMuted = true;
    this.filter = null;
  }

  initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleSoundtrack() {
    this.initContext();
    if (this.isPlaying) {
      this.stopDrone();
      this.isPlaying = false;
      return false;
    } else {
      this.startDrone();
      this.isPlaying = true;
      return true;
    }
  }

  startDrone() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    // Master drone gain
    this.droneGain = this.ctx.createGain();
    this.droneGain.gain.setValueAtTime(0.001, now);
    this.droneGain.gain.exponentialRampToValueAtTime(0.18, now + 2.5);

    this.filter = this.ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.setValueAtTime(380, now);
    this.filter.Q.setValueAtTime(2.5, now);

    const baseFreq = 54;
    const freqs = [baseFreq, baseFreq * 1.5, baseFreq * 2, baseFreq * 2.5];

    freqs.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();

      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.setValueAtTime(0.12 + idx * 0.05, now);
      lfoGain.gain.setValueAtTime(1.5, now);
      lfo.connect(osc.frequency);
      lfo.start();

      oscGain.gain.setValueAtTime(0.3 / (idx + 1), now);
      osc.connect(oscGain);
      oscGain.connect(this.filter);

      osc.start();
      this.oscillators.push(osc, lfo);
    });

    this.filter.connect(this.droneGain);
    this.droneGain.connect(this.ctx.destination);
  }

  stopDrone() {
    if (!this.ctx || !this.droneGain) return;
    const now = this.ctx.currentTime;
    this.droneGain.gain.setValueAtTime(this.droneGain.gain.value, now);
    this.droneGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);

    setTimeout(() => {
      this.oscillators.forEach(osc => {
        try { osc.stop(); } catch(e){}
      });
      this.oscillators = [];
    }, 1300);
  }

  playHapticClick(frequency = 1200) {
    if (!this.ctx) {
      try { this.initContext(); } catch(e) { return; }
    }
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.035);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.04);
    } catch (err) {}
  }

  playLuxuryChime() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      [432, 648, 864].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);

        gain.gain.setValueAtTime(0.001, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.06, now + i * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.6);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.7);
      });
    } catch(e) {}
  }
}

window.luxuryAudio = new LuxuryAudioEngine();
