/**
 * Motor de sonidos sintetizados con Web Audio API (sin archivos de audio externos).
 * Inicializa AudioContext de forma diferida tras la primera interacción del usuario.
 */

const MUTE_KEY = 'salaDeJuegos_muted';

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = this.loadMuted();
  }

  loadMuted() {
    try {
      return window.localStorage.getItem(MUTE_KEY) === 'true';
    } catch {
      return false;
    }
  }

  saveMuted() {
    try {
      window.localStorage.setItem(MUTE_KEY, String(this.muted));
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }

  isMuted() {
    return this.muted;
  }

  toggleMute() {
    this.muted = !this.muted;
    this.saveMuted();
    if (!this.muted) {
      this.playSelect();
    }
    return this.muted;
  }

  ensureContext() {
    if (this.muted) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  tone({ freq, endFreq = null, duration = 0.1, type = 'sine', gain = 0.12, delay = 0 }) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain, now + 0.01);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(amp);
    amp.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playSelect() {
    this.tone({ freq: 520, endFreq: 660, duration: 0.065, type: 'triangle', gain: 0.09 });
  }

  playPlace(stepIndex = 0) {
    // Tono ascendente sutil a medida que se completan las 8 piezas
    const scale = [392, 440, 494, 523, 587, 659, 740, 784];
    const base = scale[Math.min(stepIndex, scale.length - 1)];
    this.tone({ freq: base, endFreq: base * 1.12, duration: 0.08, type: 'triangle', gain: 0.13 });
    this.tone({ freq: base * 1.5, duration: 0.12, type: 'sine', gain: 0.08, delay: 0.045 });
  }

  playError() {
    this.tone({ freq: 210, endFreq: 140, duration: 0.13, type: 'sawtooth', gain: 0.09 });
    this.tone({ freq: 165, endFreq: 110, duration: 0.15, type: 'sawtooth', gain: 0.08, delay: 0.09 });
  }

  playTick() {
    this.tone({ freq: 880, duration: 0.035, type: 'square', gain: 0.035 });
  }

  playStart() {
    this.tone({ freq: 330, duration: 0.08, type: 'triangle', gain: 0.1, delay: 0 });
    this.tone({ freq: 440, duration: 0.08, type: 'triangle', gain: 0.1, delay: 0.06 });
    this.tone({ freq: 587, duration: 0.14, type: 'triangle', gain: 0.11, delay: 0.12 });
  }

  playWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.tone({ freq: n, duration: i === 3 ? 0.34 : 0.14, type: 'triangle', gain: 0.13, delay: i * 0.095 });
    });
  }

  playLose() {
    const notes = [392, 349.23, 311.13, 246.94];
    notes.forEach((n, i) => {
      this.tone({ freq: n, duration: i === 3 ? 0.38 : 0.16, type: 'sawtooth', gain: 0.08, delay: i * 0.12 });
    });
  }
}

export const sound = new SoundEngine();
