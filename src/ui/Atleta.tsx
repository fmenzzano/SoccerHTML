/** Telas da vida fora de campo: semana, loja de bens, patrocínio e troféus. */
import { useState } from 'react';
import { Barra, Cresce } from './Barras';
import { Cena } from './Cena';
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

export function Semana() {
  const c = useMinha(), recado = C.useCarreira((s) => s.recado);
  const livres = V.livres(c), { mandante } = K.proximoJogo(c), banco = V.banco(c, mandante);
  const acoes: [V.Acao, string, string, string, () => void][] = [
    ['treino', 'Treinar uma falta', 'chuteira', 'Você, a bola e a barreira', C.treinar],
    ['tecnico', 'Conversar com o técnico', 'apito', 'Ele quer saber como você lê o jogo', () => C.abrirAtividade('tecnico')],
    ['churrasco', 'Churrasco com o elenco', 'fogo', `Você paga a carne: ${dinheiro(V.custoChurrasco(c))}`, () => C.abrirAtividade('churrasco')],
    ['evento', 'Evento com a torcida', 'estrela', `Cachê de ${dinheiro(V.cacheEvento(c))}`, () => C.abrirAtividade('evento')],
  ];
  return (
    <>
      <div className="semana-topo"><h2>Sua semana</h2><span className="espacos" role="img" aria-label={`${livres} de ${V.VIDA.espacos} espaços livres`}>{Array.from({ length: V.VIDA.espacos }, (_, i) => <i key={i} className={i < V.VIDA.espacos - livres ? 'usado' : ''} />)}</span></div>
      <div className="quatro-barras"><Barra rotulo="Energia" v={c.energia} /><Barra rotulo="Técnico" v={c.moral} /><Barra rotulo="Elenco" v={c.elenco} /><Barra rotulo="Torcida" v={c.torcida} /></div>
      {banco && <p className="previsao banco">{MOTIVO[banco]}</p>}
      <p className="recado" role="status">{recado || (livres ? `Escolha até ${livres}. O tempo que sobrar é descanso.` : 'Semana cheia. Agora é jogo.')}</p>
      <div className="acoes-semana">{acoes.map(([a, nome, icone, texto, fazer]) => {
        const feito = c.semana.feitas.includes(a);
        return <button key={a} disabled={!V.pode(c, a)} className={feito ? 'feita' : ''} onClick={fazer}><Icone nome={icone} /><span><b>{nome}</b><small>{feito ? 'Feito nesta semana' : livres && !V.pode(c, a) ? (a === 'churrasco' && c.dinheiro < V.custoChurrasco(c) ? 'Falta dinheiro para a carne' : 'Cansado demais') : texto}</small></span></button>;
      })}</div>
      <div className="remedios">{(Object.keys(REMEDIOS) as Remedio[]).map((id) => { const r = REMEDIOS[id], usado = c.semana.remedios.includes(id); return (
        <button key={id} disabled={usado || c.dinheiro < r.preco || c.energia >= 100} onClick={() => C.viver((x) => V.tomar(x, id), `${r.nome}: corpo novo.`)}><b>{r.nome}</b><small>{usado ? 'Usado' : `Recupera energia, ${dinheiro(r.preco)}`}</small></button>); })}</div>
      <button className="principal preso" onClick={() => C.irAba('proximo')}>Ir para o jogo</button>
    </>
  );
}
export const MOTIVO: Record<Exclude<V.Banco, null>, string> = {
  cansaco: 'Cansado: você começa no banco e recebe meio salário.',
  tecnico: 'O técnico não confia em você: banco e meio salário. Converse com ele na semana.',
  reserva: 'Você ainda é reserva: banco e meio salário. Convença o técnico para virar titular.',
};

const LOCAL: Record<V.Encontro, string> = { tecnico: 'Sala do técnico', churrasco: 'Churrasco do elenco', evento: 'Encontro com a torcida' };
const RELACAO: Record<V.Encontro, 'moral' | 'elenco' | 'torcida'> = { tecnico: 'moral', churrasco: 'elenco', evento: 'torcida' };
const NOME_BARRA = { energia: 'Energia', moral: 'Técnico', elenco: 'Elenco', torcida: 'Torcida' } as const;
/** Tela própria de cada atividade: cenário, pergunta, reação e as barras mudando. */
export function Atividade() {
  const a = C.useCarreira((s) => s.atividade);
  if (!a) return null;
  const { tipo, questao: q, escolha, antes } = a;
  if (tipo === 'treino' || tipo === 'fica') return (
    <div className="atividade"><h2>{a.titulo}</h2><p>{a.texto}</p><Mudou antes={antes!} chaves={tipo === 'treino' ? ['energia'] : ['moral', 'torcida']} />
      {tipo === 'treino' && <p className="explica">O treino também encheu um pouco o anel do seu Perfil.</p>}
      <button className="principal preso" onClick={() => C.irAba(tipo === 'treino' ? 'semana' : 'inicio')}>Continuar</button></div>
  );
  const { pergunta, ordem } = q!, foi = escolha !== null;
  return (
    <div className={`atividade ${foi ? 'respondida' : ''}`}><Cena tipo={tipo} /><small className="local">{LOCAL[tipo]}</small><h2>{pergunta.fala}</h2>
      <div className="opcoes-quiz">{ordem.map((i) => <button key={i} disabled={foi} className={!foi ? '' : i === 0 ? 'certa' : i === escolha ? 'errada' : 'apagada'} onClick={() => C.responder(i)}>{pergunta.opcoes[i]}</button>)}</div>
      {foi ? <><p className={`reacao ${escolha === 0 ? 'boa' : 'ruim'}`} role="status">{escolha === 0 ? pergunta.certo : pergunta.errado}</p>
        <Mudou antes={antes!} chaves={tipo === 'tecnico' ? [RELACAO[tipo]] : [RELACAO[tipo], 'energia']} />
        {a.conquista && <p className="recado">Conquista: {a.conquista}!</p>}
        <button className="principal preso" onClick={() => C.irAba('semana')}>Continuar</button></>
        : <button className="texto" onClick={() => C.irAba('semana')}>Agora não</button>}
    </div>
  );
}
function Mudou({ antes, chaves }: { antes: C.Medidas; chaves: (keyof C.Medidas)[] }) {
  const c = useMinha();
  return <div className="evolucao">{chaves.map((k, i) => <Cresce key={k} rotulo={NOME_BARRA[k]} de={antes[k]} para={c[k]} ordem={i} />)}</div>;
}

export function Bens({ tipo }: { tipo: 'casa' | 'carro' }) {
  const c = useMinha(), meus = tipo === 'casa' ? c.casas : c.carros, atual = tipo === 'casa' ? c.casa : c.carro;
  const lista = tipo === 'casa' ? CASAS.map((q, n) => ({ ...q, efeito: q.recupera ? `Descansa ${['', 'melhor', 'bem melhor', 'como um rei'][n]}` : 'Dá para dormir' })) : CARROS.map((q, n) => ({ ...q, efeito: `${['Viagem cansativa', 'Viagem cansa menos', 'Viagem quase não cansa', 'Viagem não cansa'][n]}${q.torcida ? '. A torcida repara' : ''}` }));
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
  const c = useMinha(), [f, setF] = useState<Familia>('gols'), tacas = c.historico.flatMap((h) => [h.titulo && `Série ${h.div}`, h.copa && 'Copa', h.liberta && 'América', h.mundial && 'Mundial'].filter(Boolean).map((nome) => ({ nome, ano: h.ano, clube: h.clube })));
  // Ganhas primeiro; depois as que estão mais perto.
  const parte = (q: Conquista) => Math.min(1, q.valor(c) / q.meta);
  const lista = CONQUISTAS.filter((q) => q.familia === f).sort((a, b) => Number(c.conquistas.includes(b.id)) - Number(c.conquistas.includes(a.id)) || parte(b) - parte(a));
  return (
    <>
      <div className="saldo"><b>{c.conquistas.length}</b> de {CONQUISTAS.length} conquistas<span>{estrelas(c)} {estrelas(c) === 1 ? 'estrela' : 'estrelas'}</span></div>
      {tacas.length > 0 ? <ul className="tacas">{tacas.map((h) => <li key={`${h.ano}${h.nome}`}><Icone nome="taca" /><b>{h.nome}</b><small>Ano {h.ano}</small><Escudo id={h.clube} tam={22} /><span className="so-leitor">{clubeBase(h.clube).nome}</span></li>)}</ul> : <p className="prateleira">Nenhuma taça ainda. Ganhe um campeonato ou uma copa para abrir a prateleira.</p>}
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
  return <ul className="novas" aria-label="Conquistas novas">{l.slice(0, 1).map((q) => <li key={q.id}><Medalha q={q} ganha /><span><b>{q.nome}</b>{l.length > 1 ? `e mais ${l.length - 1} na sala de troféus` : q.como}</span></li>)}</ul>;
}
