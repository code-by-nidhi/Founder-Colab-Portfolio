// The intro and hero sounds. Every one is synthesised with the Web Audio API: no audio files to load.
// Browsers only allow sound after a user gesture, so the page may start silent until
// the visitor clicks, presses a key or uses the sound button.

type Ctx = typeof AudioContext;

const VOLUME = 0.55;

// Seconds into the hero animation. Keep in step with the timings in Hero.tsx.
const HERO_CUES = { meet: 1.35, rise: 1.75, portrait: 2.75 };
/** When the hero animation is over and it is too late to join in with the music. */
export const HERO_THEME_LATEST = 4;

export class IntroAudio {
  private readonly ctx: AudioContext;
  private readonly master: GainNode;
  private readonly impulse: AudioBuffer;
  // The current scene (intro or hero). Each has its own fader, so one can fade out while the next plays.
  private scene!: GainNode;
  private bus!: GainNode;
  private isMuted = false;
  private readonly noise: AudioBuffer;

  private static instance: IntroAudio | null = null;

  /** One audio context for the whole visit, so the visitor's choice of sound carries over. */
  static shared(): IntroAudio | null {
    return (IntroAudio.instance ??= IntroAudio.create());
  }

  private static create(): IntroAudio | null {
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

    this.impulse = this.makeImpulse(2.4, 2.8);
    this.startScene();

    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }

  /** Voices go to a bus that feeds both a dry path and a soft room reverb. */
  startScene() {
    this.scene = this.ctx.createGain();
    this.scene.connect(this.master);
    this.bus = this.ctx.createGain();
    this.bus.connect(this.scene);
    const reverb = this.ctx.createConvolver();
    reverb.buffer = this.impulse;
    const wet = this.ctx.createGain();
    wet.gain.value = 0.32;
    this.bus.connect(reverb).connect(wet).connect(this.scene);
  }

  get muted() {
    return this.isMuted;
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
    this.isMuted = muted;
    this.master.gain.setTargetAtTime(muted ? 0 : VOLUME, this.ctx.currentTime, 0.05);
  }

  /** Fades out the current scene only. */
  fadeOut(seconds = 0.3) {
    this.scene.gain.setTargetAtTime(0, this.ctx.currentTime, seconds / 3);
  }

  /** A deep cinematic hit for the logo reveal: a sub thump that drops in pitch, with a soft body. */
  boom() {
    if (this.running) this.boomAt(this.ctx.currentTime + 0.005);
  }

  private boomAt(t: number) {
    const layers: [number, number, number][] = [
      [55, 0.9, 1.8],
      [82.4, 0.32, 1.1],
      [164.8, 0.1, 0.6],
    ];
    for (const [freq, amp, decay] of layers) {
      const osc = this.ctx.createOscillator();
      osc.frequency.setValueAtTime(freq * 1.8, t);
      osc.frequency.exponentialRampToValueAtTime(freq, t + 0.14);
      const env = this.envelope(t, amp, 0.006, decay);
      osc.connect(env).connect(this.bus);
      osc.start(t);
      osc.stop(t + decay + 0.1);
    }
    this.noiseBurst(t, 0.3, 0.16, "lowpass", 700, 0.7);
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

  /**
   * The music for the hero's name animation (see Hero.tsx), in the same key as the intro.
   * `from` skips that many seconds, for when sound is only allowed part-way through.
   */
  heroTheme(from = 0) {
    this.startScene();
    const zero = this.ctx.currentTime + 0.02 - from;
    const cue = (at: number, play: (t: number) => void) => {
      if (at >= from) play(zero + at);
    };

    // 1. The letters fly in: a whoosh from each side and rising plucks.
    cue(0, (t) => {
      this.whoosh(t, HERO_CUES.meet, -0.9, 300, 3800, 0.16);
      this.whoosh(t, HERO_CUES.meet, 0.9, 300, 3800, 0.16);
    });
    [220, 277.18, 329.63, 369.99, 440, 554.37].forEach((freq, i) =>
      cue(0.2 + i * 0.2, (t) => this.pluck(t, freq, 0.07 + i * 0.008, 0.7))
    );

    // 2. They meet in the middle: a deep hit.
    cue(HERO_CUES.meet, (t) => this.boomAt(t));

    // 3. The name moves up.
    cue(HERO_CUES.rise, (t) => this.whoosh(t, 1, 0, 500, 5200, 0.12));

    // 4. The portrait rises in: a warm chord with a short melody on top.
    cue(HERO_CUES.portrait, (t) => {
      for (const [freq, amp] of [[110, 0.1], [164.81, 0.07], [220, 0.06], [277.18, 0.05], [329.63, 0.045], [493.88, 0.025]]) {
        this.pad(t, freq, amp, 0.9, 1.6, 2.4);
      }
    });
    const melody: [number, number][] = [[0.15, 659.26], [0.55, 880], [0.95, 987.77], [1.45, 1108.73], [2.25, 880]];
    for (const [at, freq] of melody) cue(HERO_CUES.portrait + at, (t) => this.pluck(t, freq, 0.075, 1.8));
  }

  /** A soft bell-like note. */
  private pluck(t: number, freq: number, amp: number, decay: number) {
    for (const [ratio, level, length] of [[1, 1, 1], [2, 0.3, 0.6], [3, 0.1, 0.35]]) {
      const osc = this.ctx.createOscillator();
      osc.frequency.value = freq * ratio;
      osc.connect(this.envelope(t, amp * level, 0.008, decay * length)).connect(this.bus);
      osc.start(t);
      osc.stop(t + decay * length + 0.1);
    }
  }

  /** A held, slightly detuned string-like note. */
  private pad(t: number, freq: number, amp: number, attack: number, hold: number, release: number) {
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(300, t);
    filter.frequency.linearRampToValueAtTime(1800, t + attack);
    filter.frequency.linearRampToValueAtTime(500, t + attack + hold + release);
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(amp, t + attack);
    env.gain.setValueAtTime(amp, t + attack + hold);
    env.gain.linearRampToValueAtTime(0, t + attack + hold + release);
    filter.connect(env).connect(this.bus);
    for (const detune of [-6, 6]) {
      const osc = this.ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.value = freq;
      osc.detune.value = detune;
      osc.connect(filter);
      osc.start(t);
      osc.stop(t + attack + hold + release + 0.1);
    }
  }

  /** Rushing air that moves from one side (`pan`, -1 to 1) to the middle. */
  private whoosh(t: number, length: number, pan: number, fromHz: number, toHz: number, gain: number) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const band = this.ctx.createBiquadFilter();
    band.type = "bandpass";
    band.Q.value = 0.9;
    band.frequency.setValueAtTime(fromHz, t);
    band.frequency.exponentialRampToValueAtTime(toHz, t + length);
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(gain, t + length * 0.75);
    env.gain.linearRampToValueAtTime(0, t + length + 0.15);
    const panner = this.ctx.createStereoPanner();
    panner.pan.setValueAtTime(pan, t);
    panner.pan.linearRampToValueAtTime(0, t + length);
    src.connect(band).connect(env).connect(panner).connect(this.bus);
    src.start(t, Math.random() * 0.9);
    src.stop(t + length + 0.2);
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
