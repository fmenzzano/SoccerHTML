/** Janela de transferências: entre uma temporada e outra o mercado abre de verdade. */
import { IDADE_FIM, acharClube, aceitarProposta, meuClube, salarioDe, sondar, type Carreira, type Proposta } from './carreira';
import { exige, interesse, vistoPeloMercado } from './jornada';
import { Rng, derivar } from './rng';
import { VIDA, subir } from './vida';

export interface Janela {
  /** Quantos clubes você ainda pode procurar. */
  pedidos: number;
  /** Clubes que já responderam. */
  respostas: { clube: string; sim: boolean }[];
  /** Salário que o clube oferece para você ficar; `assinou` quando já fechou. */
  renova: number; assinou: boolean; pediuMais: boolean;
  /** Propostas em que você já pediu mais dinheiro. */
  negociou: string[];
}
export const JANELA = { pedidos: 3, ofertas: 4, /** Quanto a mais você pede. */ pede: 1.15 };
const dez = (v: number) => Math.round(v / 10) * 10;
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const sorte = (c: Carreira, k: number) => new Rng(derivar(c.seed, 21000 + c.ano * 100 + k));

/** O clube paga pela temporada que você fez: nota, prêmios e a divisão em que ele vai jogar. */
export function novaJanela(c: Carreira): Janela {
  const h = c.historico.at(-1)!, bom = lim((h.media - 6.4) * 0.12, 0, 0.18) + (h.artilheiro ? 0.06 : 0) + (h.melhor ? 0.06 : 0) + (h.titulo ? 0.05 : 0) + (h.mundo ? 0.08 : 0), metas = h.metas;
  const teto = Math.max(c.salario, salarioDe(meuClube(c)) * 3);
  return { pedidos: JANELA.pedidos, respostas: [], renova: Math.max(c.salario, Math.min(teto, dez(c.salario * (1 + (!metas ? bom : metas[0] === metas[1] ? bom + 0.08 : metas[0] ? bom : 0))))), assinou: false, pediuMais: false, negociou: [] };
}
/** Abre depois de fechar o ano, com mais clubes interessados do que durante o campeonato. */
export function abrirJanela(c: Carreira, rng: Rng): void {
  if (c.idade >= IDADE_FIM) return;
  sondar(c, rng, JANELA.ofertas);
  c.janela = novaJanela(c);
}

const comJanela = (c: Carreira, j: Partial<Janela>): Carreira => ({ ...c, janela: { ...c.janela!, ...j } });
export const podeProcurar = (c: Carreira, id: string) => !!c.janela && c.janela.pedidos > 0 && !c.janela.assinou && !c.janela.respostas.some((r) => r.clube === id) && !c.propostas.some((p) => p.clube === id) && !!acharClube(c, id) && ['titular', 'reserva'].includes(interesse(c, acharClube(c, id)!).tipo);
/** Aqui a resposta sai na hora e o técnico não fica sabendo. */
export function procurar(c: Carreira, id: string): Carreira {
  if (!podeProcurar(c, id)) return c;
  const k = acharClube(c, id)!, { tipo } = interesse(c, k), d = vistoPeloMercado(c) - exige(k.forca), j = c.janela!, sim = tipo === 'titular' || sorte(c, 1 + j.respostas.length).next() < 0.75 + d * 0.12;
  const nova: Proposta = { clube: id, salario: dez(salarioDe(k) * (tipo === 'reserva' ? 0.8 : 1.05)), validade: 3, reserva: tipo === 'reserva', pedida: true };
  return { ...comJanela(c, { pedidos: j.pedidos - 1, respostas: [...j.respostas, { clube: id, sim }] }), propostas: sim ? [nova, ...c.propostas] : c.propostas };
}
/** Pedir mais: ou sobe o salário, ou o clube mantém o que ofereceu. Quem chega como reserva pode ouvir um adeus. */
export function negociar(c: Carreira, i: number): { c: Carreira; deu: 'sim' | 'nao' | 'saiu' } {
  const p = c.propostas[i], j = c.janela;
  if (!p || !j || j.negociou.includes(p.clube)) return { c, deu: 'nao' };
  const k = acharClube(c, p.clube)!, folga = vistoPeloMercado(c) - exige(k.forca), r = sorte(c, 20 + j.negociou.length).next(), sim = r < lim(0.45 + folga * 0.05 + (c.propostas.length - 1) * 0.1, 0.15, 0.85), saiu = !sim && r > 0.93;
  const propostas = saiu ? c.propostas.filter((x) => x !== p) : c.propostas.map((x) => (x === p && sim ? { ...x, salario: dez(x.salario * JANELA.pede) } : x));
  return { c: { ...comJanela(c, { negociou: [...j.negociou, p.clube] }), propostas }, deu: sim ? 'sim' : saiu ? 'saiu' : 'nao' };
}
export function pedirMais(c: Carreira): { c: Carreira; deu: 'sim' | 'nao' } {
  const j = c.janela;
  if (!j || j.assinou || j.pediuMais) return { c, deu: 'nao' };
  const sim = sorte(c, 40).next() < lim(0.3 + (c.moral - 50) / 150 + c.propostas.length * 0.08, 0.1, 0.85);
  return { c: { ...comJanela(c, { pediuMais: true, renova: sim ? dez(j.renova * 1.1) : j.renova }), moral: sim ? c.moral : lim(c.moral - 3, 5, 100) }, deu: sim ? 'sim' : 'nao' };
}
/** Fica com o salário novo. As outras propostas acabam. */
export function renovar(c: Carreira): Carreira {
  const j = c.janela;
  if (!j || j.assinou) return c;
  return { ...comJanela(c, { assinou: true }), salario: j.renova, propostas: [], candidatura: null, moral: subir(c.moral, VIDA.fidelidade.moral), torcida: subir(c.torcida, VIDA.fidelidade.torcida), proxAumento: 6, noticia: { tipo: 'renovou', n: j.renova } };
}
export const assinarCom = (c: Carreira, i: number): Carreira => { const d = aceitarProposta(c, i); return d === c ? c : { ...d, janela: null }; };
/** Sem assinar nada, segue o contrato que já existia. */
export const fecharJanela = (c: Carreira): Carreira => ({ ...c, janela: null, propostas: [] });
/** O save de fora pode trazer qualquer coisa. */
export function janelaValida(x: unknown): Janela | null {
  const j = x as Janela | null | undefined;
  return j && typeof j === 'object' && Number.isFinite(j.pedidos) && Number.isFinite(j.renova) && Array.isArray(j.respostas) && Array.isArray(j.negociou) ? j : null;
}
