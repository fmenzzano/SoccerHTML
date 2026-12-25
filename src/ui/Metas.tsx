/** O que a diretoria cobra, o prêmio de melhor do mundo e o que um clube ensina. */
import * as K from '../core/carreira';
import { MUNDO, type Candidato, type Feito } from '../core/melhor';
import { META, andamento, type MetaFeita } from '../core/metas';
import { ESCOLA, escola, escolaDe } from '../core/treino';
import { FASES } from '../core/copa';
import { PAISES, paisDe } from '../data/europa';
import { clubeBase, comArtigo } from '../data/clubes';
import { nomeJogador } from '../data/jogadores';
import { dinheiro } from '../data/textos';
import { Falta } from './Barras';
import { Escudo } from './Escudo';

const CONTINENTAL = ['', 'as oitavas', 'as quartas', 'a semifinal', 'a final'];
const NA_COPA = FASES.map((f, i) => (i < 1 ? '' : `${f.includes('avas') || f.includes('uartas') ? 'as' : 'a'} ${f.replace(' de final', '').toLowerCase()}`));
/** A meta em uma frase. */
export function nomeMeta(m: Pick<MetaFeita, 'tipo' | 'alvo'>, clube: string): string {
  if (m.tipo === 'liga') return m.alvo === 1 ? 'Ser campeão do campeonato' : `Terminar entre os ${m.alvo} primeiros`;
  if (m.tipo === 'gols') return `Participar de ${m.alvo} gols`;
  const taca = m.tipo === 'copa' ? PAISES[paisDe(clube)].copa : m.tipo === 'liberta' ? 'Libertadores' : 'Champions', fases = m.tipo === 'copa' ? NA_COPA : CONTINENTAL;
  return fases[m.alvo] ? `Chegar ${fases[m.alvo]!.startsWith('as ') ? `às ${fases[m.alvo]!.slice(3)}` : `à ${fases[m.alvo]!.slice(2)}`} da ${taca}` : `Ganhar a ${taca}`;
}
const hoje = (m: MetaFeita) => (m.tipo === 'liga' ? `${m.v}º hoje` : m.tipo === 'gols' ? `${m.v} de ${m.alvo}` : `${m.v} de ${m.alvo} ${m.alvo === 1 ? 'fase' : 'fases'}`);

/** Na Carreira: as metas do ano, com o ponto em que cada uma está. */
export function MetasDoAno({ c }: { c: K.Carreira }) {
  const l = andamento(c);
  if (!l.length) return null;
  const cada = Math.round((c.salario * META.premio) / 10) * 10;
  return (
    <section className="metas"><h2>Metas da diretoria</h2>
      {l.map((m) => <div key={m.tipo}><Falta nome={nomeMeta(m, c.clube)} v={m.tipo === 'liga' ? Math.min(m.alvo, Math.max(0, m.alvo * 2 - m.v)) : m.v} meta={m.alvo} feito={m.ok} /><small>{hoje(m)}</small></div>)}
      <p>Cada uma paga {dinheiro(cada)}. Todas juntas, mais {dinheiro(Math.round((c.salario * META.todas) / 10) * 10)}. A que faltar custa confiança do técnico e carinho da torcida.</p>
    </section>
  );
}
/** No fim do ano: o que deu e o que não deu. */
export function MetasFechadas({ l, premio, clube }: { l: readonly MetaFeita[]; premio: number; clube: string }) {
  return <div className="fechadas"><b>Metas da diretoria: {l.filter((m) => m.ok).length} de {l.length}</b><ul>{l.map((m) => <li key={m.tipo} className={m.ok ? 'ok' : ''}><i aria-hidden="true">{m.ok ? '✓' : '×'}</i>{nomeMeta(m, clube)}</li>)}</ul>{premio > 0 ? <p>Rendeu <b>{dinheiro(premio)}</b>.</p> : <p>Sem prêmio, e o salário não sobe na renovação.</p>}</div>;
}

const FEITO: Record<Feito, string> = { copa: 'Copa do Mundo', artCopa: 'artilheiro da Copa', champions: 'Champions', liberta: 'Libertadores', america: 'Copa América', artAmerica: 'artilheiro da Copa América', clubes: 'Mundial', artClubes: 'artilheiro do Mundial', mundial: 'Mundial', liga: 'campeão nacional', artLiga: 'artilheiro da liga', taca: 'copa nacional' };
/** Os dois maiores feitos do ano, do mais pesado para o mais leve. */
export const feitosDe = (x: Candidato): string => { const l = (Object.keys(FEITO) as Feito[]).filter((f) => x.feitos?.includes(f)).slice(0, 2).map((f) => FEITO[f]).join(' e '); return l && l[0]!.toUpperCase() + l.slice(1); };
const quem = (c: K.Carreira, x: Candidato) => (x.eu ? c.nome : nomeJogador(x.craque));
export function Podio({ c, pos, podio, premio }: { c: K.Carreira; pos: number; podio: readonly Candidato[]; premio: number }) {
  return <div className="pe-do-mundo"><b>{pos === 1 ? 'Você é o melhor jogador do mundo!' : `Melhor do mundo: ${quem(c, podio[0]!)}`}</b><ol>{podio.map((x, i) => <li key={x.craque} className={x.eu ? 'eu' : ''}><i>{i + 1}</i><Escudo id={x.id} tam={24} /><span>{quem(c, x)}{feitosDe(x) && <small>{feitosDe(x)}</small>}</span></li>)}</ol>{pos > 3 && <p>{pos <= MUNDO.lista ? <b>Você ficou em {pos}º, entre os dez melhores.</b> : `Você ficou em ${pos}º.`}</p>}{premio > 0 && <p>O prêmio foi de <b>{dinheiro(premio)}</b>.</p>}</div>;
}

const pc = (k: number) => Math.round((k - 1) * 100);
/** Quanto a mais se aprende em um clube, na proposta. */
export function Ensina({ c, id }: { c: K.Carreira; id: string }) {
  const k = K.acharClube(c, id)!, la = pc(escolaDe(k.forca, id, k.div)), aqui = pc(escola(c));
  return la === aqui ? null : <p className="ensina">{la > aqui ? `Lá você evolui ${la - aqui}% mais rápido do que aqui.` : `Lá você evolui ${aqui - la}% mais devagar do que aqui.`}</p>;
}
/** Em Evoluir: o que o clube de agora soma. */
export function Escola({ c }: { c: K.Carreira }) {
  const n = pc(escola(c)), fora = paisDe(c.clube) !== 'BR', casa = comArtigo(clubeBase(c.clube).nome);
  return <p className="explica">{n > 0 ? <>{casa[0]!.toUpperCase() + casa.slice(1)} faz cada treino e cada jogo render <b>+{n}%</b>.</> : 'Clube mais forte ensina mais: treino e jogo rendem mais lá.'}{!fora && ` Na elite da Europa, mais ${Math.round(ESCOLA.europa * 100)}%.`}</p>;
}
