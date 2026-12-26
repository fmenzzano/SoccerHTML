/** Robô bagunceiro: joga carreiras fazendo qualquer coisa em qualquer ordem e confere, a cada passo, se a carreira continua inteira.
 * Uso: npx tsx scripts/bagunca.ts [carreiras] [temporadas] [seed inicial]. Sai com erro se achar problema. */
import * as K from '../src/core/carreira';
import * as V from '../src/core/vida';
import * as P from '../src/core/patrimonio';
import * as Tr from '../src/core/treino';
import * as D from '../src/core/dilemas';
import * as J from '../src/core/janela';
import * as A from '../src/core/aparencia';
import * as Td from '../src/core/trader';
import { contratar } from '../src/core/desempenho';
import { avisos } from '../src/core/avisos';
import { aplicarLance, avancar, gritar, mudarPostura, situacaoDaChance } from '../src/core/partida';
import { noTorneio } from '../src/core/selecao';
import { Rng, derivar } from '../src/core/rng';
import { CHUTEIRAS } from '../src/data/chuteiras';
import { ACESSORIOS, LUXOS } from '../src/data/aparencia';
import { PERFORMANCE } from '../src/data/desempenho';
import { CARROS, CASAS, MOEDAS, NEGOCIOS, REMEDIOS, VERANEIOS } from '../src/data/vida';
import { jogarChance } from './chance';

export interface Problema { regra: string; onde: string; seed: number; detalhe: string }
type Acao = [string, (c: K.Carreira, r: Rng) => K.Carreira];
const chaves = <T extends object>(o: T) => Object.keys(o) as (keyof T)[];
const ACOES: Acao[] = [
  ['comprar chuteira', (c, r) => K.comprar(c, r.escolher(CHUTEIRAS).id)],
  ['evoluir', (c, r) => K.evoluir(c, r.escolher([...K.ATRIBUTOS]))],
  ['pedir aumento', (c) => K.pedirAumento(c)],
  ['pedir clube', (c, r) => K.candidatar(c, r.escolher(r.next() < 0.7 ? c.clubes : K.todos(c)).id)],
  ['aceitar proposta', (c, r) => (c.propostas.length ? K.aceitarProposta(c, r.inteiro(0, c.propostas.length - 1)) : c)],
  ['recusar proposta', (c, r) => (c.propostas.length ? K.recusarProposta(c, r.inteiro(0, c.propostas.length - 1)) : c)],
  ['encontro', (c, r) => { const a = r.escolher(['tecnico', 'churrasco'] as const); return V.pode(c, a) ? V.responder(c, a, r.inteiro(0, 2)) : c; }],
  ['evento', (c, r) => (V.pode(c, 'evento') ? V.responderQuiz(c, r.inteiro(0, 3)) : c)],
  ['remédio', (c, r) => V.tomar(c, r.escolher(chaves(REMEDIOS)))],
  ['casa ou carro', (c, r) => { const t = r.escolher(['casa', 'carro'] as const); return V.comprarBem(c, t, r.inteiro(0, (t === 'casa' ? CASAS : CARROS).length - 1)); }],
  ['patrocínio', (c) => V.assinarPatrocinio(c)],
  ['veraneio', (c, r) => P.comprarVeraneio(c, r.inteiro(0, VERANEIOS.length - 1))],
  ['negócio', (c, r) => { const q = r.escolher(NEGOCIOS).id; return r.next() < 0.7 ? P.comprarNegocio(c, q) : P.venderNegocio(c, q); }],
  ['aplicar', (c, r) => P.aplicar(c, r.escolher(['poupanca', 'fundo', 'bolsa'] as const), Math.round(c.dinheiro * r.entre(-0.8, 0.8)))],
  ['equipe', (c, r) => P.alternarEquipe(c, r.escolher(['nutri', 'personal', 'empresario', 'assessor'] as const))],
  ['trader compra', (c, r) => Td.comprarMoeda(c, r.escolher(chaves(MOEDAS)), Math.round(c.dinheiro * r.next()))],
  ['trader vende', (c, r) => Td.venderMoeda(c, r.inteiro(0, 80))],
  ['sair', (c, r) => (P.podeSair(c) ? P.sair(c, r.escolher(['namorada', 'namorado'] as const)) : c)],
  ['casar', (c) => P.casar(c)],
  ['terminar namoro', (c, r) => (c.namoro && r.next() < 0.1 ? P.terminar(c) : c)],
  ['performance', (c, r) => contratar(c, r.escolher(PERFORMANCE).id)],
  ['luxo', (c, r) => A.luxo(c, r.escolher(chaves(LUXOS)))],
  ['acessório', (c, r) => A.comprarAcessorio(c, r.escolher(chaves(ACESSORIOS)), {})],
  ['treino', (c, r) => { const k = r.escolher([...K.ATRIBUTOS]), d = Tr.comecarTreino(c, k); return d === c ? c : [0, 1, 2].reduce((x, n) => (r.next() < 0.5 ? Tr.acertarTreino(x, k, n) : x), d); }],
];

/** Onde dois valores diferem, para o relato. */
function diferenca(a: unknown, b: unknown): string {
  if (a && b && typeof a === 'object' && typeof b === 'object') for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = (a as Record<string, unknown>)[k], y = (b as Record<string, unknown>)[k]; if (JSON.stringify(x) !== JSON.stringify(y)) return `${k} > ${diferenca(x, y)}`; }
  return `${JSON.stringify(a)?.slice(0, 80)} virou ${JSON.stringify(b)?.slice(0, 80)}`;
}

/** Negócio vendido e ordem de compra não importam na comparação. */
const ordenado = (x: unknown): string => JSON.stringify(x, (_, v: unknown) => (Array.isArray(v) && v.every((q) => typeof q !== 'object') ? [...v].sort() : v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).filter(([, q]) => q !== 0).sort(([p], [q]) => (p < q ? -1 : 1))) : v));

/** O que precisa valer sempre. Devolve as regras quebradas. */
export function conferirCarreira(c: K.Carreira, fundo = true): string[] {
  const e: string[] = [], entre = (nome: string, v: number, a: number, b: number) => { if (!(v >= a && v <= b)) e.push(`${nome} fora da faixa: ${v}`); };
  const andar = (x: unknown, onde: string, f = 0): void => { if (typeof x === 'number') { if (!Number.isFinite(x)) e.push(`número inválido em ${onde}`); } else if (x && typeof x === 'object' && f < 7) for (const [k, v] of Object.entries(x)) andar(v, `${onde}.${Array.isArray(x) ? '#' : k}`, f + 1); };
  andar({ ...c, clubes: [], fora: {}, resto: [] }, 'c');
  for (const k of K.ATRIBUTOS) { entre(`atributo ${k}`, c.ficha[k], 15, 99); entre(`em campo ${k}`, K.emCampo(c)[k], 15, 99); }
  for (const k of ['energia', 'moral', 'elenco', 'torcida', 'fama'] as const) entre(k, c[k], 0, 100);
  if (!Number.isInteger(c.dinheiro)) e.push(`dinheiro quebrado: ${c.dinheiro}`);
  if (c.dinheiro < 0) e.push('dinheiro negativo');
  if (!c.chuteiras.includes(c.calcada)) e.push('calça chuteira que não tem');
  if (new Set(c.chuteiras).size !== c.chuteiras.length) e.push('chuteira repetida'); if (new Set(c.conquistas).size !== c.conquistas.length) e.push('conquista repetida');
  if (!c.clubes.some((k) => k.id === c.clube)) e.push('clube fora da liga em que joga');
  for (const k of c.clubes) { if (k.j !== k.v + k.e + k.d) e.push('tabela: jogos não batem'); entre('força de clube', k.forca, 20, 99); }
  for (const d of ['A', 'B', 'C'] as const) { const l = c.clubes.filter((k) => k.div === d), s = l.reduce((n, k) => n + k.gp - k.gc, 0); if (s) e.push(`tabela ${d}: gols feitos e sofridos não batem`); }
  if (!fundo) return e;
  const nomes = c.clubes.flatMap((k) => k.elenco.map((j) => j[0])).filter((n) => n > 0); if (new Set(nomes).size !== nomes.length) e.push('jogador em dois clubes');
  if (!c.partida && !c.posJogo && !c.fimTemporada && !c.janela && !c.aposentado) {
    const j = K.proximoJogo(c), meu = K.meuTime(c).id;
    if (!j.rival) e.push('próximo jogo sem rival'); else if (j.rival.id === meu) e.push('joga contra si mesmo');
    if (noTorneio(c) !== (j.comp === 'torneio')) e.push('torneio e próximo jogo discordam');
  }
  // Gravar e abrir de novo não pode mudar nada.
  const volta = K.carreiraValida(JSON.parse(JSON.stringify(c)));
  if (!volta) e.push('save não abre de novo');
  // Operação aberta no Trader: reabrir vende no fim do gráfico, de propósito.
  else if (!c.patrimonio.trader.aberta) { const a = JSON.parse(JSON.stringify(c)) as Record<string, unknown>, b = JSON.parse(JSON.stringify(volta)) as Record<string, unknown>; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) { if (k === 'patrimonio' && ordenado(a[k]) === ordenado(b[k])) continue; e.push(`muda ao recarregar: ${k}${process.env.DIF ? ` ${diferenca(a[k], b[k])}` : ''}`); } }
  avisos(c);
  return e;
}

export function bagunca(seed: number, temporadas: number, max = 40, /** Recebe a carreira em cada parada, para quem quiser guardar momentos. */ olhar?: (c: K.Carreira) => void): Problema[] {
  const r = new Rng(derivar(seed, 4242)), l: Problema[] = [], vistos = new Set<string>(); let c = K.novaCarreira({ nome: 'Bagunça', pe: r.escolher(['direito', 'esquerdo']), estilo: r.escolher(chaves(K.ESTILOS)), seed, acertos: r.inteiro(0, 4), pais: r.escolher(['BR', 'BR', 'ESP', 'ING', 'ITA', 'POR']) });
  const anota = (regra: string, onde: string, detalhe = '') => { const k = regra.replace(/[\d.-]+/g, '#'); if (vistos.has(k) || l.length >= max) return; vistos.add(k); l.push({ regra, onde: `ano ${c.ano} rodada ${c.rodada}: ${onde}`, seed, detalhe }); };
  /** Faz a ação, confere que não mexeu no estado antigo e que o novo está inteiro. */
  const faz = (nome: string, f: (x: K.Carreira) => K.Carreira, confere = true, fundo = false) => {
    const olha = r.next() < 0.04, antes = olha ? JSON.stringify(c) : '', velho = c;
    try { c = f(c); if (olha && JSON.stringify(velho) !== antes) anota(`mexeu no estado antigo: ${nome}`, nome); if (confere && c !== velho) for (const e of conferirCarreira(c, fundo || r.next() < 0.05)) anota(e, nome); }
    catch (x) { anota(`quebrou: ${nome}: ${(x as Error).message}`, nome, ((x as Error).stack ?? '').split('\n').slice(1, 4).join(' ')); c = velho; return false; }
    return true;
  };
  for (let passo = 0; passo < 4000 && c.ano <= temporadas && !c.aposentado; passo++) {
    if (r.next() < 0.2) c = { ...c, dinheiro: c.dinheiro + r.inteiro(0, 200000) };
    olhar?.(c);
    if (c.fimTemporada) faz('fechar temporada', (x) => ({ ...x, fimTemporada: null }));
    if (c.posJogo) faz('seguir', (x) => ({ ...x, posJogo: null }));
    if (c.dilema) { const d = D.dilemaDe(c.dilema.id)!; if (c.dilema.opcao === undefined) faz('dilema', (x) => D.escolher(x, r.inteiro(0, d.opcoes.length - 1))); faz('fechar dilema', D.fecharDilema); }
    if (c.janela) {
      for (let i = 0; i < 4 && c.janela; i++) { const q = r.inteiro(0, 5);
        if (q === 0) faz('procurar', (x) => J.procurar(x, r.escolher(K.todos(x)).id)); else if (q === 1 && c.propostas.length) faz('negociar', (x) => J.negociar(x, r.inteiro(0, x.propostas.length - 1)).c); else if (q === 2) faz('pedir mais', (x) => J.pedirMais(x).c); else if (q === 3) faz('renovar', J.renovar); else if (c.propostas.length) faz('assinar', (x) => J.assinarCom(x, r.inteiro(0, x.propostas.length - 1))); }
      if (c.janela) faz('fechar janela', J.fecharJanela);
    }
    for (let i = r.inteiro(0, 6); i > 0; i--) { const [nome, f] = r.escolher(ACOES); faz(nome, (x) => f(x, r)); }
    if (c.torneio && !c.torneio.visto) c = { ...c, torneio: { ...c.torneio, visto: true } };
    if (!faz('começar partida', K.comecarPartida, r.next() < 0.3)) break;
    let foi = true, passos = 0;
    while (foi && c.partida && !c.partida.fim && passos++ < 400) foi = faz('minuto', (x) => {
      let p = avancar(x.partida!);
      if (r.next() < 0.03) p = mudarPostura(p, r.escolher(['poupar', 'normal', 'tudo'] as const)); if (r.next() < 0.02) p = gritar(p);
      if (p.aberta !== null) { const a = K.emCampo(x, p.energia); p = aplicarLance(p, jogarChance(situacaoDaChance(p, a.velocidade), a, r.escolher(['iniciante', 'medio', 'experiente'] as const), r)); }
      return { ...x, partida: p };
    }, passos % 60 === 0);
    if (!foi || !c.partida?.fim) { anota('partida não termina', 'partida'); break; }
    olhar?.(c); const de = c.ano * 100 + c.rodada; if (!faz('encerrar partida', K.encerrarPartida, true, r.next() < 0.4)) break; if (c.ano * 100 + c.rodada < de) anota('o tempo voltou', 'encerrar partida');
  }
  return l;
}

if (process.argv[1]?.replace(/\\/g, '/').endsWith('scripts/bagunca.ts')) {
  const n = Number(process.argv[2] ?? 6), anos = Number(process.argv[3] ?? 5), de = Number(process.argv[4] ?? 1), conta = new Map<string, Problema & { vezes: number }>();
  for (let i = 0; i < n; i++) for (const p of bagunca(de + i, anos)) { const k = p.regra.replace(/[\d.-]+/g, '#'), q = conta.get(k); if (q) q.vezes++; else conta.set(k, { ...p, vezes: 1 }); }
  for (const p of [...conta.values()].sort((a, b) => b.vezes - a.vezes)) console.log(`${p.vezes}x ${p.regra} | seed ${p.seed}, ${p.onde}${p.detalhe ? `\n    ${p.detalhe}` : ''}`);
  console.log(`${n} carreiras de ${anos} anos: ${conta.size ? `${conta.size} problemas` : 'nenhum problema'}`); if (conta.size) process.exitCode = 1;
}
