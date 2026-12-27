import { useEffect, useRef } from 'react';
import { MINHA, passou, type Partida } from '../core/partida';
import type { Situacao } from '../core/tipos';
import { PELES } from '../data/aparencia';
import { fimCobranca } from '../data/textos';
import { EU, Jogada, TUNEL, VISTA, type Desfecho } from './jogada';

const TINTA = '#101a2b', CAL = 'rgb(255 246 224 / .7)';
interface Cores { c1: string; r1: string; c2: string; r2: string }
interface Papel { x: number; y: number; vx: number; vy: number; giro: number; cor: string; vida: number }

/** Gramado pintado uma vez só; cada quadro apenas copia. */
function gramado(px: number): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = Math.ceil((VISTA.l + 40) * px); c.height = Math.ceil((VISTA.a + 40) * px);
  const x = c.getContext('2d')!; x.scale(px, px); x.translate(20 - VISTA.x, 20);
  x.fillStyle = '#267a42'; x.fillRect(-60, -60, 260, 220);
  for (let i = -2; i < 13; i++) { x.fillStyle = i % 2 ? '#2f9450' : '#2a8849'; x.fillRect(i * 10, -20, 10, 104); }
  x.strokeStyle = CAL; x.lineWidth = 0.55; x.lineJoin = 'round';
  x.strokeRect(2, 2, 96, 60);
  x.beginPath(); x.moveTo(50, 2); x.lineTo(50, 62); x.moveTo(59, 32); x.arc(50, 32, 9, 0, Math.PI * 2);
  for (const s of [0, 1]) { const f = (v: number) => (s ? 100 - v : v); x.moveTo(f(2), 14.3); x.lineTo(f(17), 14.3); x.lineTo(f(17), 49.7); x.lineTo(f(2), 49.7); x.moveTo(f(2), 24); x.lineTo(f(7.5), 24); x.lineTo(f(7.5), 40); x.lineTo(f(2), 40); }
  x.stroke();
  x.beginPath(); x.arc(12, 32, 9, -0.98, 0.98); x.stroke(); x.beginPath(); x.arc(88, 32, 9, Math.PI - 0.98, Math.PI + 0.98); x.stroke();
  x.fillStyle = CAL; for (const q of [12, 50, 88]) { x.beginPath(); x.arc(q, 32, 0.6, 0, Math.PI * 2); x.fill(); }
  return c;
}

function rede(x: CanvasRenderingContext2D, lado: 0 | 1, forca: number, t: number): void {
  const s = lado ? -1 : 1, fundo = lado ? 2 : 98, onda = forca * Math.sin(t * 26) * 0.9;
  x.strokeStyle = 'rgb(255 255 255 / .55)'; x.lineWidth = 0.22; x.beginPath();
  for (let i = 0; i <= 6; i++) { const y = 28 + i * (8 / 6), b = onda * Math.sin((i / 6) * Math.PI); x.moveTo(fundo, y); x.lineTo(fundo + s * (2.7 + b), y); }
  for (let i = 1; i <= 3; i++) { const b = onda * (i / 3); x.moveTo(fundo + s * i * 0.9, 28); x.quadraticCurveTo(fundo + s * (i * 0.9 + b * 1.7), 32, fundo + s * i * 0.9, 36); }
  x.stroke();
  x.strokeStyle = '#fff'; x.lineWidth = 0.8; x.beginPath(); x.moveTo(fundo, 27.8); x.lineTo(fundo, 36.2); x.stroke();
}

/** Boca do vestiário, que aparece no apito final. */
function tunel(x: CanvasRenderingContext2D, k: number): void {
  x.save(); x.globalAlpha = k; x.translate(TUNEL.x, TUNEL.y);
  x.fillStyle = '#101a2b'; x.beginPath(); x.roundRect(-5.4, -0.6, 10.8, 9, 1.2); x.fill();
  const g = x.createLinearGradient(0, 0, 0, 7); g.addColorStop(0, '#33466b'); g.addColorStop(1, '#0b1526'); x.fillStyle = g; x.fillRect(-4.4, 0, 8.8, 9);
  x.fillStyle = '#ffc91f'; for (const s of [-1, 1]) x.fillRect(s * 4.9 - 0.4, -0.6, 0.8, 3.4);
  x.restore();
}

/** Jogador visto de cima: pés que andam, ombros com a camisa e a cabeça. */
function boneco(x: CanvasRenderingContext2D, q: { x: number; y: number; vx: number; vy: number; passo: number; giro: number }, cor: string, borda: string, pele: string, cabelo: string, tam = 1): void {
  const vel = Math.min(1, Math.hypot(q.vx, q.vy) / 9), p = Math.sin(q.passo) * 1.25 * vel;
  x.save(); x.translate(q.x, q.y);
  x.fillStyle = 'rgb(6 20 30 / .3)'; x.beginPath(); x.ellipse(0.5, 0.9, 2.1 * tam, 1.5 * tam, 0, 0, Math.PI * 2); x.fill();
  x.rotate(q.giro); x.scale(tam, tam);
  x.fillStyle = TINTA; x.beginPath(); x.ellipse(p, -0.75, 0.85, 0.5, 0, 0, Math.PI * 2); x.ellipse(-p, 0.75, 0.85, 0.5, 0, 0, Math.PI * 2); x.fill();
  x.fillStyle = pele; x.beginPath(); x.ellipse(-p * 0.7, -1.95, 0.6, 0.5, 0, 0, Math.PI * 2); x.ellipse(p * 0.7, 1.95, 0.6, 0.5, 0, 0, Math.PI * 2); x.fill();
  x.fillStyle = cor; x.strokeStyle = TINTA; x.lineWidth = 0.42; x.beginPath(); x.ellipse(0, 0, 1.2, 1.95, 0, 0, Math.PI * 2); x.fill();
  x.fillStyle = borda; x.fillRect(-1.05, -0.42, 2.1, 0.84);
  x.beginPath(); x.ellipse(0, 0, 1.2, 1.95, 0, 0, Math.PI * 2); x.stroke();
  x.fillStyle = pele; x.beginPath(); x.arc(0.2, 0, 0.9, 0, Math.PI * 2); x.fill(); x.fillStyle = cabelo; x.beginPath(); x.arc(-0.05, 0, 0.86, Math.PI * 0.42, Math.PI * 1.58); x.fill();
  x.lineWidth = 0.26; x.beginPath(); x.arc(0.2, 0, 0.94, 0, Math.PI * 2); x.stroke();
  x.restore();
}
function estrela(x: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.46 : r; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath();
  x.fillStyle = '#ffc91f'; x.strokeStyle = TINTA; x.lineWidth = 0.4; x.lineJoin = 'round'; x.stroke(); x.fill();
}

export function Campinho({ p, sit, pele, cabelo, rapido, calmo, eco = 0, ...cores }: Cores & { p: Partida; sit: Situacao | null; pele: number; cabelo: string; rapido: boolean; /** Menos movimento. */ calmo: boolean; /** Online: o desfecho chega depois do minuto; mudou, encena de novo. */ eco?: number }) {
  const ref = useRef<HTMLCanvasElement>(null), jogo = useRef<Jogada | null>(null), agora = useRef({ cores, pele, cabelo, rapido, calmo }), visto = useRef(p.min * 100 + eco), cobradas = useRef(p.disputa ? p.disputa.nos.length + p.disputa.eles.length : 0);
  useEffect(() => { agora.current = { cores, pele, cabelo, rapido, calmo }; });
  useEffect(() => {
    const j = (jogo.current ??= new Jogada({ p, sit }));
    j.cena = { p, sit };
    const d = p.disputa, n = d ? d.nos.length + d.eles.length : 0;
    // A última cobrança decidida é encenada; a sua não, porque você acabou de jogá-la.
    if (d && n > cobradas.current) {
      const lado = (n - 1) % 2 === 0 ? d.comeca : d.comeca === 'nos' ? 'eles' : 'nos', k = d[lado].length - 1, l = p.linhas.findLast((q) => q.tipo.startsWith('pen') && q.tipo !== 'penaltis' && q.tipo !== 'penMinha')!;
      if (lado === 'eles' || k !== MINHA) j.cobrar(lado === 'nos' ? 0 : 1, k, fimCobranca(l.tipo, l.texto));
    }
    cobradas.current = n;
    if (p.fim) j.encerrar();
    if (p.min * 100 + eco === visto.current) return;
    visto.current = p.min * 100 + eco;
    for (const l of p.linhas.slice(-3)) {
      if (l.min !== p.min || (l.quem !== 'nos' && l.quem !== 'eles')) continue;
      const fim: Desfecho | null = l.tipo === 'golNosso' || l.tipo === 'golEmbalo' || l.tipo === 'golDeles' || l.tipo === 'golContra' ? 'gol' : l.tipo === 'perigo' ? 'fora' : l.tipo === 'defesa' || l.tipo === 'contra' || l.tipo === 'embalo' ? 'defesa' : null;
      if (fim) j.finalizar(l.quem === 'nos' ? 0 : 1, fim);
    }
  }, [p, sit, eco]);
  useEffect(() => {
    const tela = ref.current!, x = tela.getContext('2d', { alpha: false })!;
    let raf = 0, antes = performance.now(), t = 0, esc = 1, fundo: HTMLCanvasElement | null = null, px = 1, nitido = false, papeis: Papel[] = [], festa = false;
    const medir = () => {
      const l = tela.clientWidth, a = tela.clientHeight, d = Math.min(2, window.devicePixelRatio || 1);
      if (!l || !a) return;
      tela.width = Math.round(l * d); tela.height = Math.round(a * d);
      esc = Math.min(tela.width / VISTA.l, tela.height / VISTA.a); nitido = !!jogo.current?.cena.p.disputa; px = esc * (nitido ? 2.2 : 1.25); fundo = gramado(px);
    };
    const olho = new ResizeObserver(medir); olho.observe(tela); medir();
    const quadro = (n: number) => {
      raf = requestAnimationFrame(quadro);
      const j = jogo.current, { cores: k, pele: minha, cabelo: meu, rapido: r, calmo: c } = agora.current;
      // Quadro atrasado anda em passos curtos: nada dá salto.
      let dt = Math.min(0.1, Math.max(0, (n - antes) / 1000)) * (r ? 1.9 : 1); antes = n;
      if (!j || !fundo || document.hidden) return;
      if (!nitido && j.cena.p.disputa) medir();
      t += dt;
      while (dt > 0) { j.passo(Math.min(dt, 0.02)); dt -= 0.02; }
      if (j.festa && !festa && !c) { const lado = j.festa.lado, cs = lado ? [k.c2, k.r2] : [k.c1, k.r1, '#ffc91f']; papeis = Array.from({ length: lado ? 26 : 70 }, (_, i) => { const a = i * 2.399, v = 14 + ((i * 37) % 30); return { x: lado ? 4 : 96, y: 32, vx: Math.cos(a) * v, vy: Math.sin(a) * v, giro: a, cor: cs[i % cs.length]!, vida: 1.7 }; }); }
      festa = !!j.festa;
      const zoom = c ? 1 : j.zoom, tremor = c ? 0 : j.rede > 0.6 ? Math.sin(t * 70) * (j.rede - 0.6) * 1.6 : 0;
      x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#267a42'; x.fillRect(0, 0, tela.width, tela.height);
      // Câmera: aproxima sem mostrar o que fica fora do estádio.
      const mx = VISTA.l / 2 / zoom, my = tela.height / esc / 2 / zoom, meioY = VISTA.a / 2, fx = Math.max(VISTA.x + mx, Math.min(VISTA.x + VISTA.l - mx, j.foco[0])), fy = Math.max(Math.min(meioY, my), Math.min(Math.max(meioY, VISTA.a - my), j.foco[1]));
      x.translate(tela.width / 2, tela.height / 2); x.scale(esc * zoom, esc * zoom); x.translate(-fx + tremor, -fy);
      x.drawImage(fundo, VISTA.x - 20, -20, VISTA.l + 40, VISTA.a + 40);
      rede(x, 0, j.rede && j.ladoRede === 0 ? j.rede : 0, t); rede(x, 1, j.rede && j.ladoRede === 1 ? j.rede : 0, t);
      if (j.rede > 0.45 && !c) { x.strokeStyle = `rgb(255 255 255 / ${(j.rede - 0.45) * 1.5})`; x.lineWidth = 1; x.beginPath(); x.arc(j.ladoRede ? 1 : 99, 32, (1 - j.rede) * 42, 0, Math.PI * 2); x.stroke(); }
      if (j.apito >= 0) tunel(x, Math.min(1, j.apito * 2));
      const q = j.cena.p, banco = q.min < q.entra, eu = j.times[0][EU]!;
      if (!banco && !(j.apito >= 0 && eu.y > TUNEL.y)) { const o = 0.5 + Math.sin(t * 5) * 0.5; x.strokeStyle = `rgb(255 201 31 / ${0.95 - o * 0.5})`; x.lineWidth = 0.6; x.beginPath(); x.arc(eu.x, eu.y, 3 + o * (j.cena.sit ? 2.2 : 0.7), 0, Math.PI * 2); x.stroke(); }
      const gente = j.times.flatMap((time, l) => time.map((g, i) => ({ g, l, i }))).sort((a, b) => a.g.y - b.g.y);
      for (const { g, l, i } of gente) {
        // Quem entra no túnel some no escuro.
        const some = j.apito >= 0 ? 1 - Math.max(0, Math.min(1, (g.y - TUNEL.y + 0.5) / 2.5)) : 1; if (some <= 0) continue; x.globalAlpha = some;
        // Quem ganhou comemora pulando no meio do campo.
        const venceu = j.apito >= 0 && j.apito < 1.2 && (q.disputa ? passou(q) !== !!l : l ? q.eles > q.nos : q.nos > q.eles), pulo = venceu && !c ? 1 + Math.abs(Math.sin(t * 8 + i)) * 0.28 : 1;
        const sou = !l && i === EU && !banco;
        if (sou) boneco(x, g, k.c1, k.r1, PELES[minha]!, meu, 1.25 * pulo);
        else boneco(x, g, i === 0 ? (l ? '#8a5cf0' : '#12c2ae') : l ? k.c2 : k.c1, i === 0 ? TINTA : l ? k.r2 : k.r1, PELES[(i * 3 + l * 2 + q.seed) % PELES.length]!, i % 4 ? '#1b1512' : '#8a5a2b', pulo);
      }
      x.globalAlpha = 1; const foi = j.apito >= 0 && eu.y > TUNEL.y;
      const b = j.bola;
      x.lineCap = 'round'; for (let i = 1; i < j.rastro.length; i++) { const a = j.rastro[i - 1]!, z = j.rastro[i]!; if (Math.hypot(a.x - z.x, a.y - z.y) < 0.25) continue; x.strokeStyle = `rgb(255 255 255 / ${(i / j.rastro.length) * 0.5})`; x.lineWidth = (i / j.rastro.length) * 1.3; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(z.x, z.y); x.stroke(); }
      x.fillStyle = 'rgb(6 20 30 / .35)'; x.beginPath(); x.ellipse(b.x + 0.4 + b.z * 0.2, b.y + 0.6, 1, 0.75, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#fff'; x.strokeStyle = TINTA; x.lineWidth = 0.4; x.beginPath(); x.arc(b.x, b.y - b.z, 1.1 + b.z * 0.07, 0, Math.PI * 2); x.fill(); x.stroke();
      if (!banco && !foi) estrela(x, eu.x, eu.y - 5 + Math.sin(t * 5) * 0.35, 1.7);
      papeis = papeis.filter((f) => f.vida > 0);
      for (const f of papeis) { const h = Math.min(0.05, 1 / 60) * (r ? 1.9 : 1); f.vida -= h; f.x += f.vx * h; f.y += f.vy * h; f.vx *= 0.965; f.vy = f.vy * 0.965 + 0.2; f.giro += h * 9; x.save(); x.translate(f.x, f.y); x.rotate(f.giro); x.globalAlpha = Math.min(1, f.vida * 1.6); x.fillStyle = f.cor; x.fillRect(-0.8, -0.45, 1.6, 0.9); x.restore(); }
    };
    raf = requestAnimationFrame(quadro);
    return () => { cancelAnimationFrame(raf); olho.disconnect(); };
  }, []);
  return <canvas ref={ref} className="campinho" aria-hidden="true" />;
}
