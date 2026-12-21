// AFTERGLOW sound: every noise is synthesized with WebAudio — rain on the porthole,
// dial clicks with weight, a keypad that beeps, a chain that rattles, dawn birdsong.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.rainGain = null;
  }

  // Browsers only allow audio after a gesture; the first click wakes the room up.
  wake() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.startRain();
  }

  tone(freq, seconds, { type = 'sine', gain = 0.12, slideTo = null, delay = 0 } = {}) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + seconds);
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }

  noise(seconds, { gain = 0.1, filterFreq = 900, delay = 0 } = {}) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const length = Math.max(1, Math.floor(this.ctx.sampleRate * seconds));
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const amp = this.ctx.createGain();
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    src.connect(filter).connect(amp).connect(this.ctx.destination);
    src.start(t0);
  }

  startRain() {
    const length = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) { // pinkish rain, not white hiss
      const white = Math.random() * 2 - 1;
      last = last * 0.72 + white * 0.28;
      data[i] = last * 1.6;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1400;
    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0.035;
    src.connect(filter).connect(this.rainGain).connect(this.ctx.destination);
    src.start();
  }

  click() { this.tone(1900, 0.045, { type: 'square', gain: 0.03 }); this.noise(0.03, { gain: 0.02, filterFreq: 4000 }); }
  dialTurn() { this.tone(340, 0.07, { type: 'triangle', gain: 0.09, slideTo: 240 }); this.click(); }
  keyBeep(digit) { this.tone(620 + digit * 45, 0.09, { type: 'sine', gain: 0.07 }); }
  buzzWrong() { this.tone(138, 0.32, { type: 'sawtooth', gain: 0.08 }); this.tone(147, 0.32, { type: 'sawtooth', gain: 0.06 }); }
  clunk() { this.tone(92, 0.22, { type: 'sine', gain: 0.2, slideTo: 55 }); this.noise(0.12, { gain: 0.06, filterFreq: 500 }); }
  drawerSlide() { this.noise(0.45, { gain: 0.07, filterFreq: 700 }); this.clunk(); }
  pickup() { this.tone(880, 0.1, { gain: 0.06 }); this.tone(1318, 0.14, { gain: 0.06, delay: 0.07 }); }
  uvHum(on) { this.tone(on ? 1180 : 840, 0.18, { type: 'triangle', gain: 0.045, slideTo: on ? 1560 : 620 }); }
  fuseSpark() { this.noise(0.16, { gain: 0.12, filterFreq: 6000 }); this.tone(220, 0.2, { type: 'square', gain: 0.05, slideTo: 440 }); }
  safeOpen() { this.clunk(); [523, 659, 784].forEach((f, i) => this.tone(f, 0.22, { gain: 0.07, delay: 0.1 + i * 0.09 })); }
  keyTurn() { this.click(); this.tone(210, 0.16, { type: 'triangle', gain: 0.1, delay: 0.08 }); this.clunk(); }
  chainRattle() { for (let i = 0; i < 5; i++) this.noise(0.05, { gain: 0.07, filterFreq: 5200, delay: i * 0.07 }); }
  doorCreak() { this.tone(140, 0.9, { type: 'sawtooth', gain: 0.035, slideTo: 260 }); this.noise(0.8, { gain: 0.03, filterFreq: 900 }); }
  splash() { this.noise(0.5, { gain: 0.09, filterFreq: 1100 }); }
  dawnChime() {
    [392, 523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.5, { gain: 0.07, delay: i * 0.13 }));
    for (let i = 0; i < 4; i++) this.tone(2400 + i * 300, 0.09, { gain: 0.025, delay: 0.7 + i * 0.16, slideTo: 3100 });
    if (this.rainGain) this.rainGain.gain.linearRampToValueAtTime(0.004, this.ctx.currentTime + 2.5);
  }
}
