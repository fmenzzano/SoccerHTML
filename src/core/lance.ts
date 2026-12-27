import { T, elite, porAtributo, velocidadeForte } from '../config/tuning';
import { CAMPO, DT, RAIO_BOLA } from './campo';
import { erroDaFalta, forcaDoPuxao, passaPorCima, puxaoEm, puxarBola } from './falta';
import { criarRebote } from './cenarios';
import { capsula, chao, forcas, novaBola, rede, resolverCavadinha, resolverChute, traves, velocidade, type Bola } from './fisica';
import { novoGoleiro, passoGoleiro, tocarGoleiro } from './goleiro';
import { Rng, derivar } from './rng';
import type { Atributos, Comando, Contato, Defensor, Desfecho, Destaque, Evento, Resultado, Situacao } from './tipos';

/** Quadro gravado: bola (3), rotação (3), goleiro pés/peito/mãos (9), rede (1), defensores (3 cada). */
export const MAX_DEFENSORES = 6;
export const PASSO_QUADRO = 16 + MAX_DEFENSORES * 3;
export const MAX_QUADROS = 600;

export interface Gravacao {
  quadros: Float32Array;
  n: number;
  eventos: Evento[];
}
export function novaGravacao(): Gravacao {
  return { quadros: new Float32Array(MAX_QUADROS * PASSO_QUADRO), n: 0, eventos: [] };
}

/** Bola em um instante da preparação (tempo de jogo; negativo é antes da câmera lenta). */
export function bolaEm(s: Situacao, t: number): { x: number; z: number } {
  return { x: s.bola.x + s.bola.vx * t, z: s.bola.z + s.bola.vz * t };
}

/** O marcador corre em direção à bola e para a um passo dela. */
export function defensorEm(s: Situacao, d: Defensor, t: number): { x: number; z: number } {
  if (d.tipo !== 'marcador') return { x: d.x, z: d.z };
  const b = bolaEm(s, Math.max(0, t));
  const dx = b.x - d.x, dz = b.z - d.z;
  const dist = Math.hypot(dx, dz);
  const anda = Math.min(Math.max(0, dist - 0.9), T.defensor.velMarcador * (t + 0.8));
  return { x: d.x + (dx / dist) * anda, z: d.z + (dz / dist) * anda };
}

export function distanciaMarcador(s: Situacao, t: number): number {
  const b = bolaEm(s, t);
  let menor = Infinity;
  for (const d of s.defensores) {
    if (d.tipo !== 'marcador') continue;
    const p = defensorEm(s, d, t);
    menor = Math.min(menor, Math.hypot(p.x - b.x, p.z - b.z));
  }
  return menor;
}

export function avaliarContato(atraso: number, folga = 1): Contato {
  const a = Math.abs(atraso);
  return a <= T.anel.perfeito * folga ? 'perfeito' : a <= T.anel.bom * folga ? 'bom' : 'ruim';
}

export function erroBase(finalizacao: number): number {
  const [a, b] = T.chute.erroBase;
  // Queda geométrica: cada ponto de atributo melhora a mira na mesma proporção.
  return a * Math.pow(b / a, Math.min(1.05, Math.max(-0.25, (finalizacao - 20) / 75)));
}

export function fatorForca(forca: number): number {
  const c = T.chute;
  if (forca <= c.forcaLimpa) return 1;
  return 1 + ((forca - c.forcaLimpa) / (1 - c.forcaLimpa)) * (c.erroForcaMax - 1);
}

export function fatorPressao(dist: number, mentalidade: number): number {
  const c = T.chute;
  const k = Math.min(1, Math.max(0, (c.pressaoLonge - dist) / (c.pressaoLonge - c.pressaoPerto)));
  const calma = Math.min(0.8, Math.max(0, (mentalidade - 20) / 100));
  return 1 + (c.erroPressaoMax - 1) * k * (1 - calma);
}

/** Desvio-padrão do erro no plano do gol, em metros. */
export function sigmaChute(s: Situacao, a: Atributos, c: Comando): number {
  const b = bolaEm(s, c.tempoJogo);
  const fc = c.contato === 'perfeito' ? T.chute.erroPerfeito : c.contato === 'bom' ? T.chute.erroBom : T.chute.erroRuim;
  return erroBase(a.finalizacao) * fatorForca(c.forca) * fc *
    fatorPressao(distanciaMarcador(s, c.tempoJogo), a.mentalidade) * (Math.hypot(b.x, b.z) / 20);
}

/** Põe a bola em movimento para o alvo. Usado pelo chute e pela prévia. */
export function lancar(b: Bola, a: Atributos, c: Comando, alvoX: number, alvoY: number): void {
  if (c.cavadinha) {
    b.wx = 12; b.wy = 0; b.wz = 0;
    resolverCavadinha(b, alvoX, alvoY, T.chute.elevacaoCavadinhaGraus);
    return;
  }
  b.wx = -(c.mergulho ?? 0); b.wz = 0;
  // Traço aberto para a direita: rotação que faz a bola voltar para a esquerda.
  const trivela = (a.pe === 'direito' && c.efeito < 0) || (a.pe === 'esquerdo' && c.efeito > 0);
  b.wy = c.efeito * (porAtributo(T.chute.rotacaoMax, a.efeito) + T.chute.eliteCurva * elite(a.efeito)) * (trivela ? T.chute.trivela : 1);
  const v = T.chute.velFraca + (velocidadeForte(a.forca) - T.chute.velFraca) * c.forca;
  resolverChute(b, alvoX, Math.max(RAIO_BOLA + 0.02, alvoY), v, T.chute.elevacaoMaxGraus);
}

/**
 * Resolve o lance inteiro de uma vez. Mesma situação, atributos e comando
 * dão sempre o mesmo resultado; a cena só reproduz a gravação.
 */
export function simular(s: Situacao, a: Atributos, c: Comando, grav?: Gravacao): Resultado {
  const rng = new Rng(derivar(s.seed, 77));
  const p0 = bolaEm(s, c.tempoJogo);
  const b = novaBola(p0.x, RAIO_BOLA, p0.z);
  const gol = novoGoleiro(s.goleiro.nivel, s.goleiro.x, s.goleiro.z, rng);
  gol.palpite = s.palpite ?? null;
  gol.impulso = s.palpite?.impulso ?? 1;
  gol.plantado = s.palpite?.plantado ?? false;

  const naFalta = s.tipo === 'falta' && !c.cavadinha;
  const sigma = Math.hypot(sigmaChute(s, a, c), naFalta ? T.falta.loteria * Math.hypot(p0.x, p0.z) / 20 : 0);
  const corte = T.chute.erroCorte;
  const g1 = Math.max(-corte, Math.min(corte, rng.gauss()));
  const g2 = Math.max(-corte, Math.min(corte, rng.gauss()));
  let ex = g1 * sigma, ey = g2 * sigma * 0.75;
  if (naFalta) [ex, ey] = erroDaFalta(s, a, c, ex, ey);
  // A barreira só tapa a visão da bola que passa por cima dela.
  if (s.tipo === 'falta') gol.reage += passaPorCima(s, c.alvoX + ex) ? T.goleiro.visaoBarreira : T.falta.visaoAberta;
  lancar(b, a, c, c.alvoX + ex, c.alvoY + ey);
  const v0 = velocidade(b);

  const defs = s.defensores.map((d) => ({ d, ...defensorEm(s, d, c.tempoJogo), y: 0 }));
  const eventos: Evento[] = grav ? grav.eventos : [];
  eventos.length = 0;
  if (grav) grav.n = 0;

  let t = 0;
  let dentro = false, fora = false, trave = false, toque: Desfecho | null = null, frango = false;
  let chegada: { x: number; y: number } | null = null;
  let redeTocada = false;
  let ultimoBloqueio = -1;
  const fp = c.puxoes ? forcaDoPuxao(a) : 0;
  let fim = Infinity;
  const ev = (tipo: Evento['tipo'], forca: number) => eventos.push({ t, tipo, x: b.x, y: b.y, z: b.z, forca });

  while (t < (MAX_QUADROS - 1) * DT && t < fim) {
    // Defensores
    for (const q of defs) {
      if (q.d.tipo === 'barreira') {
        const tp = t - q.d.pulo;
        const vy = Math.sqrt(2 * 9.81 * T.defensor.pulo);
        q.y = tp > 0 ? Math.max(0, vy * tp - 4.905 * tp * tp) : 0;
      }
    }
    if (c.puxoes) gol.ritmo = puxaoEm(c.puxoes, t) || gol.ritmo > 0.1 ? T.falta.leitura : 0.1;
    passoGoleiro(gol, b, t, DT, s.vento);

    let estica = 0;
    if (gol.segurou) {
      b.x = gol.mx; b.y = gol.my; b.z = gol.mz + 0.05;
    } else {
      if (c.puxoes && !toque && !trave && b.z > T.falta.ateZ) puxarBola(b, puxaoEm(c.puxoes, t), fp, DT);
      forcas(b, DT, b.y > RAIO_BOLA + 0.02 ? s.vento : 0);
      // Subpassos curtos: a 35 m/s a bola andaria 29 cm por passo e furaria a trave.
      const n = Math.max(1, Math.ceil((velocidade(b) * DT) / 0.05));
      const h = DT / n;
      for (let i = 0; i < n; i++) {
        const zAntes = b.z, xAntes = b.x, yAntes = b.y;
        b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h;
        const q = chao(b, h);
        if (q > 1.2) ev('quique', q);
        const imp = traves(b);
        if (imp > 0.5) { trave = true; ev('trave', imp); }

        if (!dentro && !fora) {
          for (const w of defs) {
            if (t - ultimoBloqueio < 0.15) break;
            const hit = capsula(b, w.x, w.y + 0.2, w.z, w.x, w.y + w.d.altura - 0.15, w.z, T.defensor.raio, 0.3);
            if (hit) { toque ??= 'bloqueio'; ultimoBloqueio = t; ev('bloqueio', hit); }
          }
          const tq = tocarGoleiro(gol, b, t, rng);
          if (tq) {
            if (tq === 'frango') frango = true;
            else toque = tq === 'encaixe' ? 'encaixe' : 'espalmada';
            ev(tq, velocidade(b));
            if (tq === 'encaixe') { fim = t + 1.3; break; }
          }
          if (zAntes > -RAIO_BOLA && b.z <= -RAIO_BOLA) {
            const k = (zAntes + RAIO_BOLA) / (zAntes - b.z);
            const cx = xAntes + (b.x - xAntes) * k, cy = yAntes + (b.y - yAntes) * k;
            chegada = { x: cx, y: cy };
            if (Math.abs(cx) < CAMPO.meiaLargura && cy < CAMPO.golAltura) {
              dentro = true; fim = t + 1.5; ev('gol', velocidade(b));
            } else {
              fora = true; fim = t + 1.1; ev('fora', velocidade(b));
            }
          }
        }
      }
      if (dentro || fora) {
        estica = rede(b, dentro, DT);
        if (estica > 0.02 && !redeTocada) { redeTocada = true; ev('rede', velocidade(b)); }
      }
      // Bola viva sem direção de gol: encerra logo.
      if (fim === Infinity && (toque || trave) && (b.vz > -0.5 || velocidade(b) < 2)) fim = t + 0.75;
      if (fim === Infinity && velocidade(b) < 0.4) fim = t + 0.3;
    }

    if (grav) gravar(grav, b, gol, estica, defs);
    t += DT;
  }

  const desfecho: Desfecho = dentro ? 'gol' : toque ?? (trave ? 'trave' : 'fora');
  const dist = Math.hypot(p0.x, p0.z);
  const destaques: Destaque[] = [];
  if (dentro && chegada) {
    if (c.cavadinha) destaques.push('cobertura');
    if (s.tipo === 'falta') destaques.push('falta');
    if (s.tipo === 'rebote') destaques.push('rebote');
    if (frango) destaques.push('frango');
    if (trave) destaques.push('trave');
    if (Math.abs(chegada.x) > 2.7 && chegada.y > 1.65) destaques.push('angulo');
    if (v0 > 29) destaques.push('bomba');
    if (Math.abs(c.efeito) > 0.55 || c.puxoes?.some((p) => Math.abs(p.u) > 0.5)) destaques.push('curva');
  }
  const solta = !dentro && !fora && !gol.segurou && s.tipo !== 'rebote' && s.tipo !== 'penalti' &&
    b.z > 3 && b.z < 17 && Math.abs(b.x) < 8 && dist > 6;
  const pos = { x: b.x, z: b.z, goleiroX: gol.fx, goleiroZ: gol.fz };
  // A sobra é de quem chega: você só bate de novo se der tempo de correr até ela.
  const minha = solta && Math.abs(b.x - p0.x * (b.z / p0.z)) <= T.sobra.lateral && Math.hypot(b.x - p0.x, b.z - p0.z) <= T.sobra.alcance + T.sobra.velocidade * Math.max(0, t - T.sobra.reacao);
  return {
    desfecho,
    gol: dentro,
    destaques,
    causa: dentro ? '' : explicar(s, c, desfecho, chegada, gol.px, dist),
    chegada,
    velocidadeKmh: Math.round(v0 * 3.6),
    comando: c,
    rebote: minha ? pos : null,
    continua: solta && !minha && s.nivelTime !== undefined ? sobraDoColega(s, pos) : null,
    duracao: t,
  };
}

/** O companheiro que finaliza: quem decide com chute no ângulo é você. */
export const colega = (n: number): Atributos => ({ finalizacao: n - porAtributo(T.sobra.colegaPontaria, n), forca: Math.min(T.sobra.colegaForca, n), efeito: n, mentalidade: n });

/** Às vezes há um companheiro na área; senão a zaga afasta. */
function sobraDoColega(s: Situacao, pos: { x: number; z: number; goleiroX: number; goleiroZ: number }): Resultado['continua'] {
  const rng = new Rng(derivar(s.seed, 601)), n = s.nivelTime!;
  if (rng.next() > T.sobra.colega) return null;
  const sit = criarRebote(s, pos), lado = rng.next() < 0.45 ? -(Math.sign(pos.goleiroX) || 1) : Math.sign(pos.goleiroX) || 1;
  return {
    sit, atr: colega(n - 8),
    comando: { alvoX: lado * rng.entre(0.6, 2.8), alvoY: rng.entre(0.3, 1.7), forca: rng.entre(0.4, 0.8), efeito: 0, contato: 'bom', atrasoContato: 0, cavadinha: false, tempoJogo: 0.35 },
  };
}

function gravar(gr: Gravacao, b: Bola, g: ReturnType<typeof novoGoleiro>, estica: number, defs: { x: number; y: number; z: number }[]): void {
  const q = gr.quadros;
  let i = gr.n * PASSO_QUADRO;
  q[i++] = b.x; q[i++] = b.y; q[i++] = b.z;
  q[i++] = b.wx; q[i++] = b.wy; q[i++] = b.wz;
  q[i++] = g.fx; q[i++] = g.fy; q[i++] = g.fz;
  q[i++] = g.px; q[i++] = g.py; q[i++] = g.pz;
  q[i++] = g.mx; q[i++] = g.my; q[i++] = g.mz;
  q[i++] = estica;
  for (let k = 0; k < MAX_DEFENSORES; k++) {
    const d = defs[k];
    q[i++] = d ? d.x : 0; q[i++] = d ? d.y : 0; q[i++] = d ? d.z : 0;
  }
  gr.n++;
}

/** Uma causa curta, a mais provável, para o jogador corrigir no próximo. */
function explicar(s: Situacao, c: Comando, d: Desfecho, chegada: { x: number; y: number } | null, gx: number, dist: number): string {
  if (d === 'bloqueio') return s.tipo === 'falta' ? 'Parou na barreira' : 'O zagueiro travou';
  if (d === 'trave') return 'Faltou um dedo';
  const tempo = c.contato === 'ruim' ? (c.atrasoContato < 0 ? 'Pegou cedo' : 'Pegou tarde') : '';
  if (d === 'fora') {
    if (chegada && chegada.y < CAMPO.golAltura && c.puxoes?.some((p) => Math.abs(p.u) > 0.35 && p.u * chegada.x > 0)) return 'Puxou demais';
    if (c.alvoY > CAMPO.golAltura) return 'Mirou por cima';
    if (Math.abs(c.alvoX) > CAMPO.meiaLargura) return 'Mirou para fora';
    if (tempo) return tempo;
    if (c.forca > 0.88) return 'Força demais';
    if (Math.abs(s.vento) > 0.4) return 'O vento levou';
    return chegada && chegada.y > CAMPO.golAltura ? 'Subiu demais' : 'Passou raspando';
  }
  if (Math.abs(c.alvoX - s.goleiro.x) < 1.1) return 'Em cima do goleiro';
  if (tempo) return tempo;
  if (c.forca < 0.35 && !c.cavadinha && dist > 12) return 'Faltou força';
  return Math.abs(gx) < 1 ? 'Em cima do goleiro' : 'O goleiro leu';
}
