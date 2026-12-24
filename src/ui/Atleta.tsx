/** Telas da vida fora de campo: semana, loja de bens, patrocínio e troféus. */
import { useState } from 'react';
import * as K from '../core/carreira';
import * as V from '../core/vida';
import { CONQUISTAS, conquista, estrelas, type Conquista, type Familia, type Metal } from '../core/conquistas';
import { CARROS, CASAS, MARCAS, REMEDIOS, type Remedio } from '../data/vida';
import { clubeBase } from '../data/clubes';
import { dinheiro } from '../data/textos';
import { Bem } from './Bem';
import { Escudo } from './Escudo';
import { Icone } from './Icone';
import * as C from './carreira';
import * as L from './loja';

const useMinha = () => L.useLoja((s) => s.salvo.carreira)!;
const jogos = (n: number) => `${n} ${n === 1 ? 'jogo' : 'jogos'}`;

function Mede({ rotulo, v }: { rotulo: string; v: number }) {
  return <div className="barra" role="meter" aria-label={rotulo} aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100}><span>{rotulo}</span><i><b className={v < 35 ? 'baixo' : ''} style={{ width: `${v}%` }} /></i><em>{Math.round(v)}%</em></div>;
}

export function Semana() {
  const c = useMinha(), recado = C.useCarreira((s) => s.recado), [conversa, setConversa] = useState(false);
  const livres = V.livres(c), { mandante } = K.proximoJogo(c), prev = Math.round(V.energiaNoJogo(c, mandante)), banco = V.banco(c, mandante), papo = V.conversaDaSemana(c);
  const acoes: [V.Acao, string, string, [string, boolean][], () => void][] = [
    ['treino', 'Treinar uma falta', 'chuteira', [['Experiência', true], [`-${V.VIDA.treino} energia`, false]], C.treinar],
    ['tecnico', 'Conversar com o técnico', 'apito', [['Técnico', true]], () => setConversa(true)],
    ['churrasco', 'Churrasco com o elenco', 'fogo', [['Elenco', true], [`-${dinheiro(V.custoChurrasco(c))}`, false], [`-${V.VIDA.churrasco} energia`, false]], () => C.viver(V.churrasco, 'O elenco adorou. Sobrou só o pão de alho.')],
    ['evento', 'Evento com a torcida', 'estrela', [['Torcida', true], [`+${dinheiro(V.cacheEvento(c))}`, true], [`-${V.VIDA.evento} energia`, false]], () => C.viver(V.evento, 'Fila de autógrafos dando volta no quarteirão.')],
  ];
  return (
    <>
      <div className="semana-topo"><h2>Sua semana</h2><span className="espacos" role="img" aria-label={`${livres} de ${V.VIDA.espacos} espaços livres`}>{Array.from({ length: V.VIDA.espacos }, (_, i) => <i key={i} className={i < V.VIDA.espacos - livres ? 'usado' : ''} />)}</span></div>
      <div className="quatro-barras"><Mede rotulo="Energia" v={c.energia} /><Mede rotulo="Técnico" v={c.moral} /><Mede rotulo="Elenco" v={c.elenco} /><Mede rotulo="Torcida" v={c.torcida} /></div>
      <p className={banco ? 'previsao banco' : 'previsao'}>{banco === 'tecnico' ? 'O técnico não confia em você: vai começar no banco.' : banco ? `Você chega ao jogo com ${prev}% e começa no banco.` : `Você chega ao próximo jogo com ${prev}% de energia.`}</p>
      <p className="recado" role="status">{recado || (livres ? `Escolha até ${livres}. Espaço livre vira descanso: +${V.VIDA.descanso}.` : 'Semana cheia. Agora é jogo.')}</p>
      {conversa && V.pode(c, 'tecnico') ? (
        <section className="papo"><h3>{papo.fala}</h3>{papo.respostas.map((r, i) => <button key={r.texto} className="secundario" onClick={() => { setConversa(false); C.viver((x) => V.conversar(x, i as 0 | 1), r.reacao); }}>{r.texto}</button>)}</section>
      ) : (
        <div className="acoes-semana">{acoes.map(([a, nome, icone, efeitos, fazer]) => {
          const feito = c.semana.feitas.includes(a);
          return <button key={a} disabled={!V.pode(c, a)} className={feito ? 'feita' : ''} onClick={fazer}><Icone nome={icone} /><span><b>{nome}</b><small>{feito ? 'Feito nesta semana' : efeitos.map(([t, bom]) => <em key={t} className={bom ? 'mais' : 'menos'}>{t}</em>)}</small></span></button>;
        })}</div>
      )}
      <div className="remedios">{(Object.keys(REMEDIOS) as Remedio[]).map((id) => { const r = REMEDIOS[id], usado = c.semana.remedios.includes(id); return (
        <button key={id} disabled={usado || c.dinheiro < r.preco || c.energia >= 100} onClick={() => C.viver((x) => V.tomar(x, id), `${r.nome}: energia recuperada.`)}><b>{r.nome}</b><small>{usado ? 'Usado' : `+${r.energia} energia, ${dinheiro(r.preco)}`}</small></button>); })}</div>
      <button className="principal preso" onClick={() => C.irAba('proximo')}>Ir para o jogo</button>
    </>
  );
}

export function Bens({ tipo }: { tipo: 'casa' | 'carro' }) {
  const c = useMinha(), meus = tipo === 'casa' ? c.casas : c.carros, atual = tipo === 'casa' ? c.casa : c.carro;
  const lista = tipo === 'casa' ? CASAS.map((q) => ({ ...q, efeito: `+${V.VIDA.recupera + q.recupera} de energia por semana` })) : CARROS.map((q) => ({ ...q, efeito: `${q.viagem ? `Viagem tira ${q.viagem} de energia` : 'Viagem não cansa'}${q.torcida ? '. Torcida e patrocínio sobem' : ''}` }));
  return (
    <>
      <p>{tipo === 'casa' ? 'Casa melhor recupera mais energia.' : 'Carro melhor cansa menos nos jogos fora.'} O custo por semana sai depois de cada jogo.</p>
      <ul className="bens">{lista.map((q, n) => { const tem = meus.includes(n), usa = atual === n; return (
        <li key={q.nome} className={usa ? 'usa' : ''}><Bem tipo={tipo} n={n} />
          <div><b>{q.nome}</b><small>{q.frase}</small><p>{q.efeito}</p><p>{q.custo ? `${dinheiro(q.custo)} por semana` : 'Sem custo'}</p></div>
          <button disabled={usa || (!tem && c.dinheiro < q.preco)} onClick={() => C.viver((x) => V.comprarBem(x, tipo, n), '')}>{usa ? (tipo === 'casa' ? 'Moro aqui' : 'Em uso') : tem ? 'Usar' : dinheiro(q.preco)}</button></li>); })}</ul>
    </>
  );
}

const META: Record<V.MetaPatrocinio, (n: number) => string> = { gols: (n) => `${n} gols`, assist: (n) => `${n} assistências`, vitorias: (n) => `${n} vitórias` };
export function Patrocinio() {
  const p = useMinha().patrocinio;
  if (!p) return null;
  return (
    <section><h2>{p.ativo ? 'Patrocínio' : 'Oferta de patrocínio'}</h2>
      <div className="patrocinio"><b>{MARCAS[p.marca]}</b><p>{META[p.meta](p.alvo)} em {jogos(V.JOGOS_PATROCINIO)}</p>
        <dl><div><dt>Por jogo</dt><dd>{dinheiro(p.porJogo)}</dd></div><div><dt>Se cumprir</dt><dd>{dinheiro(p.premio)}</dd></div>{p.ativo && <div><dt>Até agora</dt><dd>{p.feito} de {p.alvo}, {p.restam === 1 ? 'falta' : 'faltam'} {jogos(p.restam)}</dd></div>}</dl>
        {!p.ativo && <button onClick={() => C.viver(V.assinarPatrocinio, '')}>Assinar</button>}</div>
    </section>
  );
}

// ---------- Troféus ----------

const FAMILIA: Record<Familia, string> = { gols: 'Gols', passe: 'Passe e drible', partida: 'Partida', clube: 'Clube e títulos', vida: 'Vida e dinheiro' };
const METAL: Record<Metal, string> = { bronze: 'Bronze', prata: 'Prata', ouro: 'Ouro', lenda: 'Lenda' };
const curto = (n: number) => Math.floor(n).toLocaleString('pt-BR');
export function Estrelas() {
  const n = estrelas(useMinha());
  return n ? <span className="estrelas" aria-label={`${n} ${n === 1 ? 'estrela' : 'estrelas'}`}>★{n}</span> : null;
}
export function Medalha({ q, ganha }: { q: Conquista; ganha: boolean }) {
  return <span className={`medalha ${ganha ? q.metal : 'fechada'}`} role="img" aria-label={ganha ? METAL[q.metal] : `${METAL[q.metal]}, ainda não ganha`}><Icone nome={ganha ? 'taca' : 'cadeado'} /></span>;
}
export function Trofeus() {
  const c = useMinha(), [f, setF] = useState<Familia>('gols'), tacas = c.historico.filter((h) => h.titulo);
  // Ganhas primeiro; depois as que estão mais perto.
  const parte = (q: Conquista) => Math.min(1, q.valor(c) / q.meta);
  const lista = CONQUISTAS.filter((q) => q.familia === f).sort((a, b) => Number(c.conquistas.includes(b.id)) - Number(c.conquistas.includes(a.id)) || parte(b) - parte(a));
  return (
    <>
      <div className="saldo"><b>{c.conquistas.length}</b> de {CONQUISTAS.length} conquistas<span>{estrelas(c)} {estrelas(c) === 1 ? 'estrela' : 'estrelas'}</span></div>
      {tacas.length > 0 ? <ul className="tacas">{tacas.map((h) => <li key={h.ano}><Icone nome="taca" /><b>Série {h.div}</b><small>Ano {h.ano}</small><Escudo id={h.clube} tam={22} /><span className="so-leitor">{clubeBase(h.clube).nome}</span></li>)}</ul> : <p className="prateleira">Nenhuma taça ainda. Seja campeão de uma divisão para abrir a prateleira.</p>}
      <div className="familias" role="group" aria-label="Tipo de conquista">{(Object.keys(FAMILIA) as Familia[]).map((k) => <button key={k} aria-pressed={k === f} onClick={() => setF(k)}>{FAMILIA[k]}</button>)}</div>
      <ul className="conquistas">{lista.map((q) => { const ganha = c.conquistas.includes(q.id); return (
        <li key={q.id} className={ganha ? 'ganha' : ''}><Medalha q={q} ganha={ganha} /><div><b>{q.nome}</b><small>{q.como}</small>{!ganha && q.meta > 1 && <i><s style={{ width: `${parte(q) * 100}%` }} /></i>}</div>{!ganha && q.meta > 1 && <em>{curto(q.valor(c))}/{curto(q.meta)}</em>}</li>); })}</ul>
    </>
  );
}
export function NovasConquistas({ ids }: { ids: string[] }) {
  if (!ids.length) return null;
  const l = ids.map((id) => conquista(id)!).filter(Boolean), ordem = ['lenda', 'ouro', 'prata', 'bronze'];
  l.sort((a, b) => ordem.indexOf(a.metal) - ordem.indexOf(b.metal));
  return <ul className="novas" aria-label="Conquistas novas">{l.slice(0, 2).map((q) => <li key={q.id}><Medalha q={q} ganha /><span><b>{q.nome}</b>{q.como}</span></li>)}{l.length > 2 && <li className="resto">e mais {l.length - 2} na sala de troféus</li>}</ul>;
}
