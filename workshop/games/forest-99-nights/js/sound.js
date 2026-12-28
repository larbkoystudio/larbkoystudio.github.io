// เสียงทั้งหมดสังเคราะห์สดด้วย WebAudio
const Snd = {
  on: true, ctx: null,
  start() {
    if (this.ctx) return void this.ctx.resume(); const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const x = this.ctx = new C(); this.out = x.createGain(); this.out.gain.value = this.on ? .8 : 0; this.out.connect(x.destination);
    const b = this.nb = x.createBuffer(1, x.sampleRate * 3, x.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const loop = (type, f, q) => { const s = x.createBufferSource(), fl = x.createBiquadFilter(), g = x.createGain(); s.buffer = b; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = 0; s.connect(fl).connect(g).connect(this.out); s.start(); return g; };
    this.wind = loop('lowpass', 420, .3); this.rainG = loop('highpass', 1800, .2); this.river = loop('bandpass', 750, .5); this.fireG = loop('lowpass', 260, .4);
  },
  toggle() { this.on = !this.on; if (this.out) this.out.gain.value = this.on ? .8 : 0; },
  tone(f0, f1, dur, vol, type = 'sine', when = 0) { const x = this.ctx; if (!x) return; const t = x.currentTime + when, o = x.createOscillator(), g = x.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * .15); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(this.out); o.start(t); o.stop(t + dur + .02); },
  hiss(f, q, dur, vol, type = 'bandpass', when = 0) { const x = this.ctx; if (!x) return; const t = x.currentTime + when, s = x.createBufferSource(), fl = x.createBiquadFilter(), g = x.createGain(); s.buffer = this.nb; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(fl).connect(g).connect(this.out); s.start(t, Math.random() * 2, dur + .05); },
  step(w) { w ? this.hiss(900, .7, .22, .16) : (this.hiss(1500 + Math.random() * 900, .8, .09, .07), this.hiss(260, 1, .08, .12)); },
  swing() { this.hiss(700, 1.2, .16, .12); }, chop() { this.hiss(1100, 1.5, .07, .55); this.tone(190, 75, .13, .5, 'triangle'); },
  hit() { this.hiss(400, .8, .1, .5); this.tone(120, 50, .14, .4); }, pick() { this.hiss(2300, .8, .09, .13); this.hiss(1500, .8, .1, .1, 'bandpass', .07); },
  fall() { this.hiss(700, .4, 1.4, .3); this.tone(300, 60, .5, .12, 'sawtooth'); }, thud() { this.hiss(180, .5, .6, .9, 'lowpass'); this.tone(70, 32, .5, .7); },
  yelp() { this.tone(900, 420, .22, .22, 'triangle'); }, howl(v = .1) { const f = 420 + Math.random() * 120; this.tone(f, f * 1.9, .7, v, 'triangle'); this.tone(f * 1.9, f * 1.1, 1.1, v, 'triangle', .6); },
  bark(v = .15) { for (let i = 0; i < 3; i++) this.tone(620, 260, .11, v, 'sawtooth', i * .17); }, growl(v = .4) { const x = this.ctx; if (!x) return; const t = x.currentTime, o = x.createOscillator(), l = x.createOscillator(), lg = x.createGain(), g = x.createGain(), f = x.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(62, t); o.frequency.linearRampToValueAtTime(44, t + 1.7); l.frequency.value = 23; lg.gain.value = v * .6; l.connect(lg).connect(g.gain); f.type = 'lowpass'; f.frequency.value = 480; g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(v, t + .3); g.gain.linearRampToValueAtTime(.0001, t + 1.8); lg.gain.linearRampToValueAtTime(0, t + 1.8); o.connect(f).connect(g).connect(this.out); o.start(t); l.start(t); o.stop(t + 1.85); l.stop(t + 1.85); },
  thunder() { this.hiss(120, .3, 2.8, 1, 'lowpass', .3 + Math.random()); }, eat() { for (let i = 0; i < 3; i++) this.hiss(1300, 1, .07, .2, 'bandpass', i * .16); }, drink() { for (let i = 0; i < 3; i++) this.tone(280, 520, .1, .15, 'sine', i * .2); },
  tick: 0,
  amb(dt, s) { // s: night, rain, river(0-1), fire(0-1)
    const x = this.ctx; if (!x) return; const g = (n, v) => n.gain.setTargetAtTime(v, x.currentTime, .4);
    g(this.wind, .06 + s.rain * .1); g(this.rainG, s.rain * .11); g(this.river, s.river * .16); g(this.fireG, s.fire * .22);
    if (Math.random() < dt * 9 * s.fire) this.hiss(1800 + Math.random() * 2500, 2, .03, .25 * s.fire * Math.random());
    this.tick -= dt; if (this.tick < 0) { if (s.night) { this.tick = .32 + Math.random() * .25; const f = 4100 + Math.random() * 300; if (s.rain < .5) for (let i = 0; i < 4; i++) this.tone(f, f * .99, .035, .014, 'sine', i * .05); if (Math.random() < .03) { this.tone(390, 350, .35, .07); this.tone(390, 330, .5, .07, 'sine', .55); } } else { this.tick = .5 + Math.random() * 2.2; if (s.rain < .4) { const f = 1900 + Math.random() * 2200, n = 2 + Math.random() * 4 | 0, v = .012 + Math.random() * .03; for (let i = 0; i < n; i++) this.tone(f * (1 + Math.random() * .15), f * (.75 + Math.random() * .5), .09, v, 'sine', i * .13); } } }
  }
};
