export const NOTE_FREQUENCIES: Record<string, number> = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
};

export interface PlayingTrackMeta {
  id: string;
  title: string;
  artist: string;
  bpm: number;
  genre?: string;
}

type Listener = (current: PlayingTrackMeta | null) => void;

class MusicLabAudioEngine {
  private ctx: AudioContext | null = null;
  private loopTimer: number | null = null;
  private currentTrack: PlayingTrackMeta | null = null;
  private step = 0;
  private listeners: Set<Listener> = new Set();

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.currentTrack);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach((fn) => fn(this.currentTrack));
  }

  getCurrentTrack(): PlayingTrackMeta | null {
    return this.currentTrack;
  }

  playPianoNote(freq: number, duration = 0.55) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.18, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc1.connect(gain);
    osc2.connect(osc2Gain);
    osc2Gain.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration);
    osc2.stop(now + duration);
  }

  playChord(notes: string[], arpeggiate = true) {
    notes.forEach((note, idx) => {
      const freq = NOTE_FREQUENCIES[note] ?? 261.63;
      window.setTimeout(() => {
        this.playPianoNote(freq, 0.7);
      }, arpeggiate ? idx * 140 : 0);
    });
  }

  private triggerKick(ctx: AudioContext, time: number) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.14);
    gain.gain.setValueAtTime(0.32, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.24);
  }

  private triggerHat(ctx: AudioContext, time: number, accent = false) {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(accent ? 5400 : 4200, time);
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(3200, time);
    gain.gain.setValueAtTime(accent ? 0.06 : 0.035, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.06);
  }

  private triggerSynthStep(ctx: AudioContext, time: number, freq: number, isBass = false) {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = isBass ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isBass ? 420 : 1800, time);

    gain.gain.setValueAtTime(isBass ? 0.11 : 0.09, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + (isBass ? 0.22 : 0.28));

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.3);
  }

  toggleTrack(track: PlayingTrackMeta) {
    if (this.currentTrack?.id === track.id) {
      this.stop();
      return;
    }
    this.stop();

    const ctx = this.ensureContext();
    if (!ctx) return;

    this.currentTrack = track;
    this.step = 0;
    this.notify();

    const stepMs = Math.max(95, Math.round((60 / Math.max(60, Math.min(180, track.bpm)) / 2) * 1000));
    const isLofi = (track.genre ?? '').toLowerCase().includes('lo-fi') || track.bpm < 100;
    const melodyPattern = isLofi
      ? [329.63, 0, 392.0, 440.0, 0, 349.23, 392.0, 0]
      : [261.63, 329.63, 392.0, 523.25, 440.0, 392.0, 349.23, 329.63];
    const bassPattern = isLofi
      ? [130.81, 0, 0, 146.83, 110.0, 0, 130.81, 0]
      : [130.81, 0, 130.81, 0, 146.83, 0, 164.81, 0];

    const tick = () => {
      if (!this.ctx || !this.currentTrack) return;
      const now = this.ctx.currentTime + 0.01;
      const idx = this.step % 8;

      if (idx % 2 === 0 && (!isLofi || idx === 0 || idx === 4)) {
        this.triggerKick(this.ctx, now);
      }
      if (idx % 2 === 1) {
        this.triggerHat(this.ctx, now, idx === 3 || idx === 7);
      }
      const melFreq = melodyPattern[idx];
      if (melFreq > 0) {
        this.triggerSynthStep(this.ctx, now, melFreq, false);
      }
      const bassFreq = bassPattern[idx];
      if (bassFreq > 0) {
        this.triggerSynthStep(this.ctx, now, bassFreq, true);
      }

      this.step += 1;
    };

    tick();
    this.loopTimer = window.setInterval(tick, stepMs);
  }

  stop() {
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.currentTrack) {
      this.currentTrack = null;
      this.notify();
    }
  }
}

export const audioEngine = new MusicLabAudioEngine();

export async function downloadTrackStemWav(title: string, bpm: number) {
  const sampleRate = 22050;
  const durationSec = 4;
  const offline = new OfflineAudioContext(1, sampleRate * durationSec, sampleRate);
  const stepSec = 60 / Math.max(70, Math.min(160, bpm)) / 2;
  const notes = [261.63, 329.63, 392.0, 523.25, 440.0, 392.0, 349.23, 329.63];

  for (let i = 0; i < Math.floor(durationSec / stepSec); i++) {
    const t = i * stepSec;
    const osc = offline.createOscillator();
    const gain = offline.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(notes[i % notes.length], t);
    gain.gain.setValueAtTime(0.22, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + stepSec * 0.9);
    osc.connect(gain);
    gain.connect(offline.destination);
    osc.start(t);
    osc.stop(t + stepSec * 0.92);
  }

  const buffer = await offline.startRendering();
  const pcm = buffer.getChannelData(0);
  const wavBytes = new ArrayBuffer(44 + pcm.length * 2);
  const view = new DataView(wavBytes);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + pcm.length * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, pcm.length * 2, true);

  let offset = 44;
  for (let i = 0; i < pcm.length; i++, offset += 2) {
    const s = Math.max(-1, Math.min(1, pcm[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }

  const blob = new Blob([wavBytes], { type: 'audio/wav' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title.replace(/\s+/g, '_')}_${bpm}BPM.wav`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
