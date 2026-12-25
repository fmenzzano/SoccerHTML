/** Sons sintetizados em Web Audio: nada para baixar. */
class Som {
  private ctx: AudioContext | null = null;
  private saida!: GainNode;
  private ruido!: AudioBuffer;
  private torcidaG!: GainNode;
  private agudoG!: GainNode;
  mudo = false;

  /** Chame dentro de um toque: é quando o navegador libera o áudio. */
  liberar(): void {
    if (!this.ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      const c = (this.ctx = new AC());
      const comp = c.createDynamicsCompressor();
      this.saida = c.createGain();
      this.saida.gain.value = this.mudo ? 0 : 0.9;
      this.saida.connect(comp).connect(c.destination);
      this.ruido = c.createBuffer(1, c.sampleRate * 3, c.sampleRate);
      const d = this.ruido.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.torcidaG = this.camada(420, 0.6, 0.05);
      this.agudoG = this.camada(1150, 0.9, 0.012);
    }
    if (this.ctx.state !== 'running') void this.ctx.resume();
  }

  private camada(freq: number, q: number, vol: number): GainNode {
    const c = this.ctx!, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), o = c.createOscillator(), og = c.createGain();
    s.buffer = this.ruido; s.loop = true; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol;
    o.frequency.value = 0.23; og.gain.value = vol * 0.35; o.connect(og).connect(g.gain); o.start();
    s.connect(f).connect(g).connect(this.saida); s.start();
    return g;
  }

  calar(m: boolean): void {
    this.mudo = m;
    if (this.ctx) this.saida.gain.setTargetAtTime(m ? 0 : 0.9, this.ctx.currentTime, 0.03);
  }
  pausar(): void { void this.ctx?.suspend(); }
  retomar(): void { if (this.ctx) void this.ctx.resume(); }

  /** 0 a 1: quanto a torcida está sentindo o perigo. */
  perigo(k: number): void {
    if (!this.ctx) return;
    this.torcidaG.gain.setTargetAtTime(0.05 + k * 0.16, this.ctx.currentTime, 0.18);
    this.agudoG.gain.setTargetAtTime(0.012 + k * 0.05, this.ctx.currentTime, 0.18);
  }

  private chiado(freq: number, q: number, vol: number, dur: number, tipo: BiquadFilterType = 'bandpass', ate = freq, ataque = 0.004): void {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.ruido; f.type = tipo; f.Q.value = q;
    f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, ate), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(this.saida); s.start(t, Math.random() * 1.5, dur + 0.05);
  }
  private tom(freq: number, ate: number, vol: number, dur: number, tipo: OscillatorType = 'sine', atraso = 0): void {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime + atraso, o = c.createOscillator(), g = c.createGain();
    o.type = tipo; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(ate, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.saida); o.start(t); o.stop(t + dur + 0.02);
  }

  chute(f: number): void {
    this.tom(150 + 50 * f, 48, 0.55 + 0.4 * f, 0.13 + 0.05 * f);
    this.chiado(1400 + 2200 * f, 0.8, 0.22 + 0.4 * f, 0.05 + 0.03 * f);
    if (f > 0.75) this.tom(90, 34, 0.5, 0.24);
  }
  rede(f: number): void { this.chiado(5200, 0.7, 0.16 + 0.3 * f, 0.34, 'bandpass', 1500); this.chiado(900, 0.6, 0.12, 0.2, 'lowpass', 300); }
  trave(f: number): void {
    for (const [h, v, d] of [[415, 0.5, 1.1], [1130, 0.3, 0.8], [2190, 0.16, 0.5], [3380, 0.08, 0.3]] as const) this.tom(h, h * 0.992, v * (0.5 + 0.5 * f), d);
    this.chiado(2600, 1, 0.4, 0.04);
  }
  luva(f: number): void { this.chiado(620, 0.8, 0.35 + 0.35 * f, 0.09, 'lowpass', 180); this.tom(120, 60, 0.35, 0.09); }
  corpo(): void { this.tom(110, 50, 0.5, 0.12); this.chiado(400, 0.7, 0.3, 0.08, 'lowpass', 150); }
  quique(f: number): void { this.tom(95, 52, 0.12 + 0.25 * f, 0.08); }
  apito(): void {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime, g = c.createGain(), m = c.createOscillator(), mg = c.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.09, t + 0.02); g.gain.setValueAtTime(0.09, t + 0.26); g.gain.linearRampToValueAtTime(0.0001, t + 0.33);
    m.frequency.value = 38; mg.gain.value = 130; m.connect(mg); m.start(t); m.stop(t + 0.35);
    for (const f of [2350, 2780]) { const o = c.createOscillator(); o.type = 'square'; o.frequency.value = f; mg.connect(o.frequency); o.connect(g); o.start(t); o.stop(t + 0.35); }
    g.connect(this.saida);
  }
  gol(): void {
    this.chiado(520, 0.5, 0.75, 3.4, 'bandpass', 640, 0.12); this.chiado(1250, 0.7, 0.32, 2.8, 'bandpass', 980, 0.2);
    [0, 0.13, 0.26].forEach((a, i) => this.tom([392, 494, 587][i]!, [392, 494, 587][i]!, 0.12, 0.5, 'triangle', a));
  }
  uuh(): void { this.chiado(760, 1.4, 0.55, 1.3, 'bandpass', 300, 0.1); this.chiado(1500, 1.6, 0.16, 1.1, 'bandpass', 600, 0.1); }
  private banda: GainNode | null = null;
  /** Festa do título: a torcida cresce, a taça sobe, entram os metais e a batucada. `calmo` deixa só a torcida. */
  campeao(): void {
    if (!this.ctx) return;
    this.calarBanda();
    const c = this.ctx, g = c.createGain(), t0 = c.currentTime, sobe = 2.1; g.gain.value = 0.9; g.connect(this.saida); this.banda = g;
    const nota = (f: number, ate: number, vol: number, dur: number, tipo: OscillatorType, em: number) => {
      const o = c.createOscillator(), e = c.createGain(), t = t0 + em; o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(ate, t + dur);
      e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(vol, t + 0.012); e.gain.setValueAtTime(vol, t + dur * 0.55); e.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(e).connect(g); o.start(t); o.stop(t + dur + 0.02);
    };
    this.perigo(0.6); this.chiado(280, 0.8, 0.5, sobe, 'bandpass', 950, sobe * 0.92);
    for (let i = 0; i < 16; i++) nota(150, 70, 0.05 + i * 0.014, 0.1, 'triangle', 0.5 + i * 0.1);
    // Metais: melodia nossa, em dó.
    for (const [f, em, d] of [[392, 0, 0.16], [523, 0.17, 0.16], [659, 0.34, 0.16], [784, 0.51, 0.5], [659, 1.05, 0.2], [784, 1.28, 0.95], [880, 2.4, 0.3], [784, 2.75, 0.3], [659, 3.1, 0.3], [784, 3.45, 0.9]] as const) for (const [k, v] of [[1, 0.075], [1.5, 0.03], [0.5, 0.05]] as const) nota(f * k, f * k * 1.002, v, d, 'sawtooth', sobe + em);
    // Batucada: surdo no tempo, tamborim no contratempo.
    for (let b = 0; b < 56; b++) { const em = sobe + 0.1 + b * 0.25; if (b % 2 === 0) nota(b % 4 ? 74 : 92, 46, 0.34, 0.2, 'sine', em); if (b % 8 !== 2 && b % 4 !== 0) nota(920, 760, 0.045, 0.05, 'square', em); if (b % 8 === 3) nota(1240, 1000, 0.04, 0.05, 'square', em + 0.125); }
  }
  /** A taça subiu: estouro da torcida. */
  ergueu(): void { this.perigo(1); this.gol(); this.chiado(3000, 0.6, 0.35, 0.5, 'bandpass', 700); }
  calarBanda(): void { if (!this.ctx || !this.banda) return; const b = this.banda; b.gain.setTargetAtTime(0, this.ctx.currentTime, 0.12); setTimeout(() => b.disconnect(), 700); this.banda = null; this.perigo(0.2); }
  toque(): void { this.tom(520, 760, 0.12, 0.07, 'triangle'); }
  ponto(i: number): void { this.tom(500 + i * 70, 560 + i * 80, 0.12, 0.12, 'triangle'); }
}
export const som = new Som();

export function vibrar(p: number | number[]): void {
  // Não existe no iOS.
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(p);
}
