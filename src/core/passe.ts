import { T, porAtributo } from '../config/tuning';
import { DT, RAIO_BOLA } from './campo';
import { criarSituacao } from './cenarios';
import { chao, forcas, novaBola, type Bola } from './fisica';
import { posicaoBase } from './goleiro';
import { MAX_DEFENSORES, MAX_QUADROS, PASSO_QUADRO, bolaEm, type Gravacao } from './lance';
import { Rng, derivar } from './rng';
import type { Atributos, Comando, Companheiro, Defensor, Resultado, Situacao } from './tipos';

const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Cenário de passe ou lançamento: dois companheiros, um deles mais livre. */
export function criarPasse(tipo: 'passe' | 'lancamento', seed: number, nivel: number, nivelTime: number): Situacao {
  const rng = new Rng(derivar(seed, 13));
  const longo = tipo === 'lancamento';
  const x = rng.entre(-5, 5), z = longo ? rng.entre(33, 38) : rng.entre(24, 28);
  const ux = x / Math.hypot(x, z), uz = z / Math.hypot(x, z);
  // Posições em torno do eixo bola-gol, para caber na tela em pé.
  const pt = (frente: number, lado: number) => ({ x: x - ux * frente + uz * lado, z: z - uz * frente - ux * lado });
  const livre = rng.sinal();
  const comp: Companheiro[] = [];
  const f1 = longo ? rng.entre(17, 21) : rng.entre(9, 13), f2 = longo ? rng.entre(14, 19) : rng.entre(8, 12);
  const a = pt(f1, livre * rng.entre(3.2, 5.2)), b = pt(f2, -livre * rng.entre(2.6, 5));
  comp.push({ ...a, vx: -livre * rng.entre(0, 0.8), vz: -rng.entre(1.6, 3), numero: 9 });
  comp.push({ ...b, vx: livre * rng.entre(0, 0.6), vz: -rng.entre(1.2, 2.4), numero: 7 });
  const def: Defensor[] = [];
  const zaga = (q: { x: number; z: number }) => def.push({ tipo: 'zaga', x: q.x, z: q.z, altura: T.defensor.altura, pulo: 9 });
  const aperto = lim((nivel - 40) / 50, 0, 1);
  zaga({ x: b.x + rng.entre(-0.9, 0.9), z: b.z - rng.entre(0.9, 1.6) });
  zaga(pt(f1 * rng.entre(0.45, 0.6), -livre * (rng.entre(0.1, 1.3) + (1 - aperto) * 0.5)));
  zaga({ x: a.x + (longo ? -livre : livre) * rng.entre(0.6, 2.4), z: a.z - (longo ? rng.entre(2.6, 5.2) : rng.entre(2.2, 3.6)) + aperto * 0.6 });
  const g = posicaoBase(x, z, longo ? 2 : 1.4);
  return { tipo, seed, bola: { x, z, vx: 0, vz: 0 }, goleiro: { nivel, x: g.x, z: g.z }, defensores: def, vento: 0, temAnel: false, companheiros: comp, nivelTime };
}

/** No meio-campo: três marcadores entre você e quem pode receber. O passe certo solta o ataque. */
export function criarPasseMeio(seed: number, nivel: number, nivelTime: number): Situacao {
  const rng = new Rng(derivar(seed, 23)), s = criarPasse('passe', seed, nivel, nivelTime);
  const x = rng.entre(-14, 14), z = rng.entre(45, 51), dx = x - s.bola.x, dz = z - s.bola.z, g = posicaoBase(x, z, 2);
  const leva = <P extends { x: number; z: number }>(q: P): P => ({ ...q, x: q.x + dx, z: q.z + dz });
  return { ...s, meio: true, bola: { ...s.bola, x, z }, goleiro: { nivel, x: g.x, z: g.z }, companheiros: s.companheiros!.map(leva), defensores: s.defensores.map(leva) };
}

/** O capitão aponta: o companheiro escolhido arranca para o gol a partir de onde está. */
export function mandarCorrer(s: Situacao, i: number, t: number): Situacao {
  const m = s.companheiros![i]!, q = companheiroEm(m, t), d = Math.hypot(q.x, q.z), v = T.passe.velArrancada;
  const vx = (-q.x / d) * v * 0.35, vz = -v;
  return { ...s, companheiros: s.companheiros!.map((c, k) => (k === i ? { ...c, x: q.x - vx * t, z: q.z - vz * t, vx, vz, corre: true } : c)) };
}

export function companheiroEm(c: Companheiro, t: number): { x: number; z: number } {
  return { x: c.x + c.vx * t, z: Math.max(4.5, c.z + c.vz * t) };
}

/** Linha de impedimento (z): o penúltimo adversário ou a bola, o que estiver mais perto do gol. Null no escanteio. */
export function linhaImpedimento(s: Situacao): number | null {
  if (s.escanteio || s.meio || !s.companheiros) return null;
  const z = [s.goleiro.z, ...s.defensores.map((d) => d.z)].sort((a, b) => a - b);
  return Math.min(s.bola.z, z[1] ?? s.bola.z);
}
/** O companheiro `i` está impedido se o passe sair no instante `t`. */
export function impedido(s: Situacao, i: number, t: number): boolean {
  const l = linhaImpedimento(s);
  return l !== null && companheiroEm(s.companheiros![i]!, t).z < l - T.passe.folgaImpedimento;
}

/** Tira a bola do pé rumo ao ponto (x, z) no chão. */
export function lancarPasse(b: Bola, tipo: 'passe' | 'lancamento', x: number, z: number, forca: number): void {
  const dx = x - b.x, dz = z - b.z, d = Math.max(1, Math.hypot(dx, dz));
  if (tipo === 'passe') {
    // Chega com velocidade de domínio; gesto forte acelera o passe.
    const v = Math.min(24, Math.sqrt(16 + 2 * T.fisica.atritoGrama * d) * (1.1 + 0.45 * forca) + d * 0.09);
    b.vx = (dx / d) * v; b.vz = (dz / d) * v; b.vy = 0;
    return;
  }
  const ang = (T.passe.elevacao * Math.PI) / 180;
  let v = Math.sqrt((9.81 * d) / Math.sin(2 * ang)) * 1.08;
  for (let i = 0; i < 12; i++) {
    const c = { ...b, vx: (dx / d) * v * Math.cos(ang), vz: (dz / d) * v * Math.cos(ang), vy: v * Math.sin(ang) };
    const x0 = c.x, z0 = c.z;
    let t = 0;
    do { forcas(c, 1 / 60); c.x += c.vx / 60; c.y += c.vy / 60; c.z += c.vz / 60; t += 1 / 60; } while (c.y > RAIO_BOLA && t < 5);
    const foi = Math.hypot(c.x - x0, c.z - z0);
    if (Math.abs(foi - d) < 0.05) break;
    v *= Math.pow(d / foi, 0.55);
  }
  b.vx = (dx / d) * v * Math.cos(ang); b.vz = (dz / d) * v * Math.cos(ang); b.vy = v * Math.sin(ang);
}

const VAZIO = { gol: false, destaques: [], chegada: null, velocidadeKmh: 0, rebote: null } as const;

/** `alvoX` e `alvoY` do comando são x e z no gramado. */
export function simularPasse(s: Situacao, a: Atributos, c: Comando, grav?: Gravacao): Resultado {
  const tipo = s.tipo as 'passe' | 'lancamento';
  const rng = new Rng(derivar(s.seed, 91));
  const at = a.passe ?? a.efeito;
  const p0 = bolaEm(s, c.tempoJogo);
  let gx = c.alvoX, gz = c.alvoY;
  const g1 = lim(rng.gauss(), -2, 2), g2 = lim(rng.gauss(), -2, 2);
  if (tipo === 'passe') {
    const e = (g1 * porAtributo(T.passe.erroRasteiro, at) * Math.PI) / 180;
    const dx = gx - p0.x, dz = gz - p0.z;
    gx = p0.x + dx * Math.cos(e) - dz * Math.sin(e); gz = p0.z + dx * Math.sin(e) + dz * Math.cos(e);
  } else {
    const e = porAtributo(T.passe.erroLancamento, at) * (Math.hypot(gx - p0.x, gz - p0.z) / 22);
    gx += g1 * e; gz += g2 * e;
  }
  const b = novaBola(p0.x, RAIO_BOLA, p0.z);
  lancarPasse(b, tipo, gx, gz, c.forca);

  // Trajetória inteira primeiro; depois, quem chega antes em algum ponto dela.
  const n = Math.min(MAX_QUADROS, 420), tr = new Float32Array(n * 6);
  for (let i = 0; i < n; i++) {
    tr.set([b.x, b.y, b.z, b.wx, b.wy, b.wz], i * 6);
    forcas(b, DT); b.x += b.vx * DT; b.y += b.vy * DT; b.z += b.vz * DT; chao(b, DT);
  }
  interface Jog { x: number; z: number; v: number; r: number; alc: number; vx: number; vz: number; nosso: boolean; i: number; k: number; px: number; pz: number }
  const jogs: Jog[] = [];
  s.companheiros!.forEach((m, i) => {
    const q = companheiroEm(m, c.tempoJogo);
    jogs.push({ ...q, v: m.corre ? T.passe.velArrancada : T.passe.velCompanheiro, r: m.corre ? 0 : 0.12, alc: T.passe.alcanceCompanheiro, vx: m.vx, vz: m.vz, nosso: true, i, k: Infinity, px: 0, pz: 0 });
  });
  const surpresa = s.companheiros!.some((m) => m.corre) ? T.passe.surpresa : 0;
  s.defensores.forEach((d, i) => jogs.push({ x: d.x, z: d.z, v: porAtributo(T.passe.velZaga, s.goleiro.nivel), r: surpresa + porAtributo(T.passe.reacaoZaga, s.goleiro.nivel) + (tipo === 'lancamento' ? T.passe.zagaNoAlto : 0), alc: T.passe.alcanceZaga, vx: 0, vz: 0, nosso: false, i, k: Infinity, px: 0, pz: 0 }));
  for (const j of jogs) {
    for (let k = 12; k < n; k += 2) {
      // O zagueiro corta de cabeça; quem recebe precisa dominar.
      if (tr[k * 6 + 1]! > (j.nosso ? 1.65 : 1.95)) continue;
      const t = k * DT, dx = tr[k * 6]! - j.x, dz = tr[k * 6 + 2]! - j.z;
      if (Math.hypot(dx, dz) - j.alc <= j.v * Math.max(0, t - j.r)) { j.k = k; j.px = tr[k * 6]!; j.pz = tr[k * 6 + 2]!; break; }
    }
    if (j.k === Infinity) { j.px = tr[(n - 1) * 6]!; j.pz = tr[(n - 1) * 6 + 2]!; }
  }
  let dono = jogs.reduce((m, j) => (j.k < m.k ? j : m));
  if (tipo === 'lancamento') {
    // Bola alta: ganha quem se posiciona primeiro no ponto de queda, não quem alcança mais alto.
    let kq = 30;
    while (kq < n - 1 && tr[kq * 6 + 1]! > 1.6) kq++;
    const chega = (j: Jog) => (j.nosso ? j.r : surpresa + porAtributo(T.passe.reacaoZaga, s.goleiro.nivel)) + Math.max(0, Math.hypot(tr[kq * 6]! - j.x, tr[kq * 6 + 2]! - j.z) - j.alc) / j.v;
    const primeiro = jogs.reduce((m, j) => (chega(j) < chega(m) ? j : m));
    if (chega(primeiro) <= kq * DT) { dono = primeiro; dono.k = kq; dono.px = tr[kq * 6]!; dono.pz = tr[kq * 6 + 2]!; }
  }
  const fora = (k: number) => tr[k * 6 + 2]! < 0 || Math.abs(tr[k * 6]!) > 34;
  let kFim = Math.min(dono.k, n - 1);
  let saiu = dono.k === Infinity;
  for (let k = 0; k < kFim; k++) if (fora(k)) { kFim = k; saiu = true; break; }
  const ok = !saiu && dono.nosso;

  if (grav) {
    grav.eventos.length = 0; grav.n = Math.min(MAX_QUADROS, kFim + 1 + (ok ? 6 : 40));
    for (let k = 0; k < grav.n; k++) {
      const o = k * PASSO_QUADRO, q = grav.quadros, kb = Math.min(k, kFim) * 6;
      for (let m = 0; m < 6; m++) q[o + m] = tr[kb + m]!;
      const g = s.goleiro;
      q.set([g.x, 0, g.z, g.x, 1.42, g.z, g.x, 1.08, g.z + 0.3, 0], o + 6);
      for (let m = 0; m < MAX_DEFENSORES; m++) {
        const j = jogs[m];
        let x = 0, z = 0;
        if (j) {
          const t = Math.min(k, kFim) * DT, d = Math.hypot(j.px - j.x, j.pz - j.z) || 1;
          // Só o dono chega na bola; os outros param perto.
          const anda = Math.min(Math.max(0, d - (j === dono ? 0.45 : 1.3)), j.v * Math.max(0, t - j.r));
          x = j.x + ((j.px - j.x) / d) * anda; z = j.z + ((j.pz - j.z) / d) * anda;
        }
        q[o + 16 + m * 3] = x; q[o + 17 + m * 3] = 0; q[o + 18 + m * 3] = z;
      }
    }
  }
  const duracao = kFim * DT + (ok ? 0.05 : 0.3);
  const bx = tr[kFim * 6]!, bz = Math.max(5.5, Math.min(17, tr[kFim * 6 + 2]!));
  if (!ok) return { ...VAZIO, destaques: [], desfecho: 'interceptado', causa: saiu ? 'Forte demais, saiu do campo' : 'O zagueiro chegou antes', comando: c, duracao, continua: null };
  // Vale a posição na hora do toque, e só de quem recebe.
  if (impedido(s, dono.i, c.tempoJogo)) return { ...VAZIO, destaques: [], desfecho: 'impedido', causa: 'Ele passou da linha antes do passe', comando: c, duracao: duracao + 0.25, continua: null };
  if (s.meio) return { ...VAZIO, destaques: [], desfecho: 'recebido', causa: '', comando: c, duracao, continua: null };
  if (s.tabela) {
    // Ele devolve de primeira no espaço: chute de frente, com um marcador atrasado do lado livre do corpo.
    const x = lim(p0.x * 0.5 + bx * 0.2, -5, 5), z = lim(p0.z - 9.5, 12, 17), g = posicaoBase(x, z, 1.1);
    const devolve: Situacao = { ...criarSituacao('rolando', derivar(s.seed, 43), s.goleiro.nivel, 'normal'), bola: { x, z, vx: (Math.sign(p0.x - bx) || 1) * 0.9, vz: -1.8 }, goleiro: { nivel: s.goleiro.nivel, x: g.x, z: g.z },
      defensores: [{ tipo: 'marcador', x: x + (a.pe === 'esquerdo' ? -3.6 : 3.6), z: z + 2.6, altura: T.defensor.altura, pulo: 9 }] };
    return { ...VAZIO, destaques: [], desfecho: 'recebido', causa: '', comando: c, duracao, continua: null, devolve };
  }
  // O companheiro domina e finaliza.
  const nivel = s.nivelTime ?? 50, atr: Atributos = { finalizacao: nivel - 12, forca: nivel, efeito: nivel, mentalidade: nivel };
  const pg = posicaoBase(bx, bz, 1.0);
  const sit: Situacao = {
    tipo: 'rolando', seed: derivar(s.seed, 31), bola: { x: bx, z: bz, vx: -Math.sign(bx) * 0.4, vz: -1.6 },
    // O passe tirou o goleiro do lugar: ele ainda vem do lado de onde a bola saiu.
    goleiro: { nivel: s.goleiro.nivel, x: pg.x - (Math.sign(bx) || 1) * -0.25, z: pg.z }, defensores: [], vento: 0, temAnel: true,
  };
  const canto = rng.next() < 0.8 ? -(Math.sign(bx) || 1) : Math.sign(bx) || 1;
  const comando: Comando = {
    alvoX: canto * rng.entre(2.3, 3.2), alvoY: rng.next() < 0.6 ? rng.entre(0.25, 0.8) : rng.entre(1.4, 2),
    forca: rng.entre(0.45, 0.75), efeito: 0, contato: rng.next() < 0.3 ? 'perfeito' : 'bom', atrasoContato: 0, cavadinha: false, tempoJogo: 0.4,
  };
  return { ...VAZIO, destaques: [], desfecho: 'recebido', causa: '', comando: c, duracao, continua: { sit, atr, comando } };
}
