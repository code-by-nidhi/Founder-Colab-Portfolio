// Every intro sound is synthesised with the Web Audio API: no audio files to load.
// Browsers only allow sound after a user gesture, so the intro may start muted until
// the visitor turns it on with the sound button.

type Ctx = typeof AudioContext;

const VOLUME = 0.55;

export class IntroAudio {
  private readonly ctx: AudioContext;
  private readonly master: GainNode;
  private readonly bus: GainNode;
  private readonly noise: AudioBuffer;

  static create(): IntroAudio | null {
    const AudioCtor: Ctx | undefined =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: Ctx }).webkitAudioContext;
    if (!AudioCtor) return null;
    try {
      return new IntroAudio(new AudioCtor());
    } catch {
      return null;
    }
  }

  private constructor(ctx: AudioContext) {
    this.ctx = ctx;

    this.master = ctx.createGain();
    this.master.gain.value = VOLUME;
    this.master.connect(ctx.destination);

    // Voices go to a bus that feeds both a dry path and a soft room reverb.
    this.bus = ctx.createGain();
    this.bus.connect(this.master);
    const reverb = ctx.createConvolver();
    reverb.buffer = this.makeImpulse(2.4, 2.8);
    const wet = ctx.createGain();
    wet.gain.value = 0.32;
    this.bus.connect(reverb).connect(wet).connect(this.master);

    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }

  get running() {
    return this.ctx.state === "running";
  }

  /**
   * Asks the browser to start sound. Without a user gesture most browsers keep it suspended
   * (and the promise pending), so listen with `onStateChange` instead of awaiting this.
   */
  tryStart() {
    this.ctx.resume().catch(() => {});
  }

  onStateChange(listener: (running: boolean) => void) {
    const handler = () => listener(this.running);
    this.ctx.addEventListener("statechange", handler);
    return () => this.ctx.removeEventListener("statechange", handler);
  }

  setMuted(muted: boolean) {
    this.master.gain.setTargetAtTime(muted ? 0 : VOLUME, this.ctx.currentTime, 0.05);
  }

  fadeOut(seconds = 0.3) {
    this.master.gain.setTargetAtTime(0, this.ctx.currentTime, seconds / 3);
  }

  close() {
    this.ctx.close().catch(() => {});
  }

  /** A soft tap on glass: a bright fundamental plus the inharmonic partials of a small glass object. */
  glassTap(gain = 1, pitch = 1) {
    if (!this.running) return;
    const t = this.ctx.currentTime + 0.005;
    const base = 1760 * pitch;
    const partials: [number, number, number][] = [
      [1, 1, 0.55],
      [2.76, 0.45, 0.28],
      [5.4, 0.22, 0.14],
      [8.93, 0.1, 0.07],
    ];
    for (const [ratio, amp, decay] of partials) {
      const osc = this.ctx.createOscillator();
      osc.frequency.value = base * ratio;
      const env = this.envelope(t, 0.12 * gain * amp, 0.002, decay);
      osc.connect(env).connect(this.bus);
      osc.start(t);
      osc.stop(t + decay + 0.05);
    }
    this.noiseBurst(t, 0.05 * gain, 0.012, "highpass", 5000, 0.7);
  }

  /** A gentle pad that rises in brightness and volume over `duration` seconds. */
  swell(duration: number) {
    if (!this.running) return;
    const t = this.ctx.currentTime + 0.01;
    const end = t + duration;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = 0.8;
    filter.frequency.setValueAtTime(180, t);
    filter.frequency.exponentialRampToValueAtTime(2600, end);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(0.11, end - 0.05);
    env.gain.setTargetAtTime(0.0001, end, 0.12);
    filter.connect(env).connect(this.bus);

    // A major chord, slightly detuned, drifting up a little as it grows.
    for (const [i, freq] of [110, 164.81, 220, 277.18, 329.63].entries()) {
      for (const detune of [-7, 7]) {
        const osc = this.ctx.createOscillator();
        osc.type = i < 2 ? "sawtooth" : "triangle";
        osc.frequency.value = freq;
        osc.detune.setValueAtTime(detune, t);
        osc.detune.linearRampToValueAtTime(detune + 60, end);
        osc.connect(filter);
        osc.start(t);
        osc.stop(end + 1);
      }
    }

    // Airy noise layer that opens up with the pad.
    const air = this.ctx.createBufferSource();
    air.buffer = this.noise;
    air.loop = true;
    const band = this.ctx.createBiquadFilter();
    band.type = "bandpass";
    band.Q.value = 0.6;
    band.frequency.setValueAtTime(600, t);
    band.frequency.exponentialRampToValueAtTime(4200, end);
    const airGain = this.ctx.createGain();
    airGain.gain.setValueAtTime(0.0001, t);
    airGain.gain.linearRampToValueAtTime(0.05, end - 0.05);
    airGain.gain.setTargetAtTime(0.0001, end, 0.1);
    air.connect(band).connect(airGain).connect(this.bus);
    air.start(t);
    air.stop(end + 1);
  }

  /** One warm chime: a soft major chord with a bell-like overtone and a long tail. */
  chime() {
    if (!this.running) return;
    const t = this.ctx.currentTime + 0.005;
    const notes: [number, number][] = [
      [261.63, 0.1],
      [523.25, 0.16],
      [659.25, 0.11],
      [783.99, 0.09],
      [1046.5, 0.05],
    ];
    notes.forEach(([freq, amp], i) => {
      const start = t + i * 0.012;
      for (const [ratio, level, type] of [
        [1, 1, "sine"],
        [2, 0.25, "sine"],
        [2.76, 0.06, "sine"],
      ] as [number, number, OscillatorType][]) {
        const osc = this.ctx.createOscillator();
        osc.type = type;
        osc.frequency.value = freq * ratio;
        const decay = 2.8 / ratio;
        const env = this.envelope(start, amp * level, 0.008, decay);
        osc.connect(env).connect(this.bus);
        osc.start(start);
        osc.stop(start + decay + 0.1);
      }
    });
  }

  /** A light mechanical key click. */
  keyClick() {
    if (!this.running) return;
    const t = this.ctx.currentTime + 0.003;
    this.noiseBurst(t, 0.22, 0.03, "bandpass", 2200 + Math.random() * 1800, 1.1);
    const thock = this.ctx.createOscillator();
    thock.frequency.value = 140 + Math.random() * 50;
    const env = this.envelope(t, 0.08, 0.002, 0.04);
    thock.connect(env).connect(this.bus);
    thock.start(t);
    thock.stop(t + 0.08);
  }

  private envelope(start: number, peak: number, attack: number, decay: number) {
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(peak, start + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, start + attack + decay);
    return env;
  }

  private noiseBurst(start: number, gain: number, length: number, type: BiquadFilterType, freq: number, q: number) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const filter = this.ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    filter.Q.value = q;
    const env = this.envelope(start, gain, 0.001, length);
    src.connect(filter).connect(env).connect(this.bus);
    src.start(start, Math.random() * 0.9);
    src.stop(start + length + 0.02);
  }

  private makeImpulse(seconds: number, decay: number) {
    const rate = this.ctx.sampleRate;
    const length = Math.floor(rate * seconds);
    const impulse = this.ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** decay;
    }
    return impulse;
  }
}
