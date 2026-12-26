/** Telas da vida fora de campo: semana, loja de bens, patrocínio e troféus. */
import { useEffect, useState } from 'react';
import { Escola } from './Metas';
import { Barra, Cresce, corDe } from './Barras';
import { Cena } from './Cena';
import * as K from '../core/carreira';
import { BRASIL } from '../data/selecoes';
import { aluguelDaCasa } from '../core/patrimonio';
import * as V from '../core/vida';
import * as Tr from '../core/treino';
import { CONQUISTAS, conquista, estrelas, type Conquista, type Familia, type Metal } from '../core/conquistas';
import { CARROS, CASAS, MARCAS } from '../data/vida';
import { clubeBase } from '../data/clubes';
import { NOME_ATRIBUTO, DICA_ATRIBUTO, dinheiro } from '../data/textos';
import { Bem, Item } from './Bem';
import { luxo } from '../core/aparencia';
import { LUXOS, type Luxo } from '../data/aparencia';
import { Compra } from './Compra';
import { Escudo } from './Escudo';
import { Radar } from './Carta';
import { Remedios } from './Desempenho';
import { Icone } from './Icone';
import { Repertorio } from './Repertorio';
import * as C from './carreira';
import * as L from './loja';

const useMinha = () => L.useLoja((s) => s.salvo.carreira)!;
const jogos = (n: number) => `${n} ${n === 1 ? 'jogo' : 'jogos'}`;

export function Semana() {
  const c = useMinha(), recado = C.useCarreira((s) => s.recado);
  const livres = V.livres(c), banco = K.bancoHoje(c);
  const acoes: [V.Acao, string, string, string, () => void][] = [
    ['tecnico', 'Conversar com o técnico', 'apito', 'Ele quer saber como você lê o jogo', () => C.abrirAtividade('tecnico')],
    ['churrasco', 'Churrasco com o elenco', 'fogo', `Você paga a carne: ${dinheiro(V.custoChurrasco(c))}`, () => C.abrirAtividade('churrasco')],
    ['evento', 'Evento com a torcida', 'estrela', `Três perguntas. Cachê de ${dinheiro(V.cacheEvento(c))}`, C.abrirQuiz],
  ];
  return (
    <>
      <div className="semana-topo"><h2>Sua semana</h2><span className="espacos" role="img" aria-label={`${livres} de ${V.VIDA.espacos} espaços livres`}>{Array.from({ length: V.VIDA.espacos }, (_, i) => <i key={i} className={i < V.VIDA.espacos - livres ? 'usado' : ''} />)}</span></div>
      <div className="quatro-barras"><Barra rotulo="Energia" v={K.energiaHoje(c)} baixo={V.VIDA.bancoEnergia} /><Barra rotulo="Técnico" v={c.moral} /><Barra rotulo="Elenco" v={c.elenco} /><Barra rotulo="Torcida" v={c.torcida} /></div>
      {banco && <p className="previsao banco">{MOTIVO[banco]}</p>}
      <p className="recado" role="status">{recado || (livres ? `Escolha até ${livres} encontros. O tempo que sobrar é descanso.` : 'Agenda cheia. Ainda dá para treinar.')}</p>
      <div className="acoes-semana">
        <button onClick={() => C.irAba('treinos')}><Icone nome="chuteira" /><span><b>Treinar</b><small>{c.semana.treinos.length ? `${c.semana.treinos.length} ${c.semana.treinos.length === 1 ? 'treino feito' : 'treinos feitos'}. Dá para fazer mais` : 'Um por atributo. O primeiro é grátis'}</small></span><Icone nome="seta" /></button>
        {acoes.map(([a, nome, icone, texto, fazer]) => {
        const feito = c.semana.feitas.includes(a);
        return <button key={a} disabled={!V.pode(c, a)} className={feito ? 'feita' : ''} onClick={fazer}><Icone nome={icone} /><span><b>{nome}</b><small>{feito ? 'Feito nesta semana' : livres && !V.pode(c, a) ? (a === 'churrasco' && c.dinheiro < V.custoChurrasco(c) ? 'Falta dinheiro para a carne' : 'Cansado demais') : texto}</small></span></button>;
      })}
        {c.idade >= 18 && <button className={c.semana.feitas.includes('sair') ? 'feita' : ''} onClick={() => C.irAba('vida')}><Icone nome="coracao" /><span><b>{c.namoro ? `Sair com ${c.namoro.nome}` : 'Conhecer alguém'}</b><small>{c.semana.feitas.includes('sair') ? 'Feito nesta semana' : c.namoro ? `Afeto em ${Math.round(c.namoro.afeto)}%` : 'Estilo de vida e namoro'}</small></span><Icone nome="seta" /></button>}</div>
      <Remedios c={c} />
      <button className="secundario" onClick={() => C.irAba('loja', 'performance')}>Ver itens de performance</button>
    </>
  );
}
export const MOTIVO: Record<Exclude<V.Banco, null>, string> = {
  cansaco: `Energia abaixo de ${V.VIDA.bancoEnergia}%: você começa no banco e recebe meio salário.`,
  tecnico: 'O técnico não confia em você: banco e meio salário. Converse com ele na semana.',
  reserva: 'Você ainda é reserva: banco e meio salário. Convença o técnico para virar titular.',
};

/** O overall aparece só aqui: número grande, anel com o caminho até o próximo e o mapa dos atributos embaixo. */
function Overall({ c }: { c: K.Carreira }) {
  const aberto = C.useCarreira((x) => x.explica), o = Tr.caminhoOverall(c.ficha), mais = K.maisOverall(c), volta = 2 * Math.PI * 52;
  return (
    <section className="ovr">
      <div className="ovr-topo">
        <div className="ovr-anel" role="img" aria-label={`${o.hoje}, ${Math.round(o.quanto * 100)}% do caminho até ${o.hoje + 1}`}>
          <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" /><circle className="cheio" cx="60" cy="60" r="52" strokeDasharray={`${o.quanto * volta} ${volta}`} /></svg><b>{o.hoje}</b></div>
        <div className="ovr-lado"><h2>Overall</h2>
          {mais > 0 && <p><sup>+{mais}</sup> com chuteira e itens</p>}
          <button aria-expanded={aberto} onClick={() => C.explicarOverall(!aberto)}>{aberto ? 'Fechar' : 'Como sobe?'}</button></div>
      </div>
      {aberto && <div className="como-sobe"><p>É a média dos seus sete atributos. {o.faltam === 1 ? 'Falta 1 ponto' : `Faltam ${o.faltam} pontos`} de atributo para fechar o anel e subir.</p>
        <ul><li><b>Treinando</b>Cada atributo tem o seu treino, logo abaixo.</li><li><b>Jogando</b>Gol melhora finalização e força. Falta, a curva. Passe, drible e pênalti, o atributo deles.</li><li><b>Com pontos livres</b>Boas notas dão pontos para pôr onde quiser.</li><li><b>Com itens</b>Chuteira e itens de performance somam por cima, no número verde. Os clubes olham só o número grande.</li></ul></div>}
      <Radar c={c} />
    </section>
  );
}

/** Um treino por atributo. O limite é a perna e o bolso. */
export function Treinos() {
  const c = useMinha(), e = K.emCampo(c, 100), preco = Tr.precoTreino(c), hoje = K.energiaHoje(c), depois = K.energiaHoje({ ...c, energia: c.energia - Tr.TREINO.energia }), min = V.VIDA.bancoEnergia, podre = c.energia < Tr.TREINO.energia + 10, custoMin = Math.min(...K.ATRIBUTOS.filter((k) => c.ficha[k] < 95).map((k) => K.custoPonto(c.ficha[k]))), gasta = c.pontos >= custoMin;
  return (
    <>
      <Overall c={c} />
      <div className="treinar-topo"><h2>Treinar</h2>{!gasta && c.pontos > 0 && Number.isFinite(custoMin) && <span><b>{c.pontos}</b> {c.pontos === 1 ? 'ponto' : 'pontos'}, +1 custa <b>{custoMin}</b></span>}</div>
      <Escola c={c} />
      <Barra rotulo="Energia para o próximo jogo" v={hoje} baixo={V.VIDA.bancoEnergia} />
      {!c.desfalque && (hoje < min || depois < min) && <p className="previsao banco">{hoje < min ? `Abaixo de ${min}% você começa no banco. Recupere a perna na sua semana.` : podre ? `O corpo não aguenta outro treino nesta semana.` : `Cuidado: mais um treino leva você a ${Math.round(depois)}%, e abaixo de ${min}% é banco.`}</p>}
      {gasta && <p className="tem-pontos"><b>{c.pontos}</b> {c.pontos === 1 ? 'ponto livre' : 'pontos livres'}. Escolha onde pôr.</p>}
      <ul className="atributos treinos">{K.ATRIBUTOS.map((k) => { const t = Tr.travaTreino(c, k), custo = K.custoPonto(c.ficha[k]), mais = e[k] - c.ficha[k], sobe = c.pontos >= custo && c.ficha[k] < 95, cheia = Math.floor((c.progresso[k] / Tr.barraDe(c.ficha[k])) * 100); return (
        <li key={k} className={gasta ? 'com-ponto' : ''}>
          <strong>{c.ficha[k]}{mais !== 0 && <small className={mais > 0 ? 'mais' : 'menos'}>{mais > 0 ? '+' : ''}{mais}</small>}</strong>
          <div><b>{NOME_ATRIBUTO[k]}</b><small>{DICA_ATRIBUTO[k]}</small><p><i role="img" aria-label={`Até o próximo ponto: ${cheia}%`}><s style={{ width: `${cheia}%`, background: corDe(cheia) }} /></i><em aria-hidden="true">{cheia}%</em></p></div>
          {gasta && <button className="sobe" disabled={!sobe} onClick={() => C.evoluir(k)} aria-label={`Subir ${NOME_ATRIBUTO[k]}, custa ${custo}`}>+1{custo > 1 && <small>{custo} pts</small>}</button>}
          <button disabled={!!t} onClick={() => C.treinar(k)} aria-label={`Treinar ${NOME_ATRIBUTO[k]}`}>{t === 'feito' ? 'Feito' : t === 'energia' ? 'Cansado' : 'Treinar'}{!t || t === 'dinheiro' ? <small>{preco ? dinheiro(preco) : 'grátis'}</small> : null}</button></li>); })}</ul>
      <button className="botao-semana" onClick={() => C.irAba('loja', 'chuteiras')}><Icone nome="chuteira" /><span><b>Chuteiras</b>Somam direto nos atributos</span></button>
      <section><h2>Seus dribles</h2><Repertorio a={K.emCampo(c, 100)} /></section>
    </>
  );
}

const LOCAL: Record<V.Encontro, string> = { tecnico: 'Sala do técnico', churrasco: 'Churrasco do elenco' };
const RELACAO: Record<V.Encontro, 'moral' | 'elenco'> = { tecnico: 'moral', churrasco: 'elenco' };
const NOME_BARRA = { energia: 'Energia', moral: 'Técnico', elenco: 'Elenco', torcida: 'Torcida' } as const;
/** Tela própria de cada atividade: cenário, pergunta, reação e as barras mudando. */
export function Atividade() {
  const a = C.useCarreira((s) => s.atividade), c = useMinha();
  if (!a) return null;
  const { tipo, escolha, antes } = a;
  if (tipo === 'treino' && a.treino) { const { k, marcas, de, para, subiu } = a.treino; return (
    <div className="atividade"><h2>{a.titulo}</h2><Marcas l={marcas} /><p>{a.texto}</p>
      <div className="evolucao"><Cresce rotulo={NOME_ATRIBUTO[k]} de={de * 100} para={subiu ? 100 : para * 100} sufixo="%" /></div>
      {subiu > 0 && <div className="ganhou-ponto"><b>{NOME_ATRIBUTO[k]} +{subiu}</b>Agora é {c.ficha[k]}. Seu overall está em {K.media(c.ficha)}.</div>}
      <Mudou antes={antes!} chaves={['energia']} />
      <button className="principal preso" onClick={() => C.irAba('treinos')}>Continuar</button></div>); }
  if (tipo === 'fica') return (
    <div className="atividade"><h2>{a.titulo}</h2><p>{a.texto}</p><Mudou antes={antes!} chaves={['moral', 'torcida']} />
      <button className="principal preso" onClick={() => C.irAba('inicio')}>Continuar</button></div>
  );
  if (tipo === 'evento' && a.vez === a.quiz!.length) return (
    <div className="atividade"><Cena tipo="evento" /><h2>{['A torcida coçou a cabeça', 'A torcida deu risada junto', 'A torcida aprovou', 'A torcida foi à loucura!'][a.acertos!]}</h2>
      <p>{a.acertos} de {a.quiz!.length} respostas certas.</p><Mudou antes={antes!} chaves={['torcida', 'energia']} />
      {a.conquista && <p className="recado">Conquista: {a.conquista}!</p>}
      <button className="principal preso" onClick={() => C.irAba('semana')}>Continuar</button></div>
  );
  const quiz = tipo === 'evento', { pergunta, ordem } = quiz ? a.quiz![a.vez!]! : a.questao!, foi = escolha !== null, par = tipo as V.Encontro;
  return (
    <div className={`atividade ${foi ? 'respondida' : ''}`} key={a.vez ?? 0}><Cena tipo={tipo as V.Acao} /><small className="local">{quiz ? `Quiz da torcida, pergunta ${a.vez! + 1} de ${a.quiz!.length}` : LOCAL[par]}</small><h2>{pergunta.fala}</h2>
      <div className="opcoes-quiz">{ordem.map((i) => <button key={i} disabled={foi} className={!foi ? '' : i === 0 ? 'certa' : i === escolha ? 'errada' : 'apagada'} onClick={() => (quiz ? C.responderQuiz(i) : C.responder(i))}>{pergunta.opcoes[i]}</button>)}</div>
      {foi ? <><p className={`reacao ${escolha === 0 ? 'boa' : 'ruim'}`} role="status">{escolha === 0 ? pergunta.certo : pergunta.errado}</p>
        {!quiz && <Mudou antes={antes!} chaves={[RELACAO[par], 'energia']} />}
        {!quiz && a.conquista && <p className="recado">Conquista: {a.conquista}!</p>}
        <button className="principal preso" onClick={() => (quiz ? C.seguirQuiz() : C.irAba('semana'))}>{quiz && a.vez! < a.quiz!.length - 1 ? 'Próxima pergunta' : 'Continuar'}</button></>
        : (!quiz || a.vez === 0) && <button className="texto" onClick={() => C.irAba('semana')}>Agora não</button>}
    </div>
  );
}
/** Acertos e erros das tentativas. */
export function Marcas({ l }: { l: boolean[] }) {
  return <ol className="marcas-treino" aria-label={`${l.filter(Boolean).length} acertos em ${l.length}`}>{l.map((ok, i) => <li key={i} className={ok ? 'gol' : 'nao'}><Icone nome={ok ? 'bola' : 'x'} /></li>)}</ol>;
}
function Mudou({ antes, chaves }: { antes: C.Medidas; chaves: (keyof C.Medidas)[] }) {
  const c = useMinha(), agora = C.medir(c);
  return <div className="evolucao">{chaves.map((k, i) => <Cresce key={k} rotulo={NOME_BARRA[k]} de={antes[k]} para={agora[k]} ordem={i} />)}</div>;
}

export function Bens({ tipo }: { tipo: 'casa' | 'carro' }) {
  const c = useMinha(), meus = tipo === 'casa' ? c.casas : c.carros, atual = tipo === 'casa' ? c.casa : c.carro;
  const lista = tipo === 'casa' ? CASAS.map((q, n) => ({ ...q, n, efeito: q.recupera ? `+${q.recupera} de energia depois de cada jogo${q.elenco ? '. O elenco adora aparecer' : ''}` : 'Sem energia extra' })) : CARROS.map((q, n) => ({ ...q, n, efeito: `${q.viagem ? `Jogo fora tira ${q.viagem} de energia` : 'Jogo fora não cansa'}${q.conforto ? `. Conforto: +${q.conforto} por jogo` : ''}${q.torcida ? '. A torcida repara' : ''}` }));
  const [quer, setQuer] = useState<number | null>(null), b = quer === null ? null : lista[quer]!, conta = tipo === 'casa' ? 'Contas da casa' : 'Gasolina e oficina';
  return (
    <>
      {b && <Compra nome={b.nome} preco={b.preco} saldo={c.dinheiro} foto={<Bem tipo={tipo} n={quer!} />} linhas={[`${b.efeito}.`, `${conta}: ${dinheiro(b.custo)} a cada jogo, só enquanto você usa.`, tipo === 'casa' ? `Quando você se mudar, ela vira aluguel: ${dinheiro(aluguelDaCasa(quer!))} por jogo.` : 'Não dá para vender depois.']} pronto={tipo === 'casa' ? 'já é o seu endereço.' : 'já está na garagem.'} comprar={() => C.viver((x) => V.comprarBem(x, tipo, quer!), '')} fechar={() => setQuer(null)} />}
      <p>{tipo === 'casa' ? 'Você paga a casa uma vez. Depois, as contas dela saem do seu dinheiro a cada jogo. A que você não usa vira aluguel.' : 'Você paga o carro uma vez. Depois, gasolina e oficina saem do seu dinheiro a cada jogo.'}</p>
      <ul className="bens">{[...lista].sort((a, b) => a.preco - b.preco).map((q) => { const n = q.n, tem = meus.includes(n), usa = atual === n; return (
        <li key={q.nome} className={usa ? 'usa' : ''}><Bem tipo={tipo} n={n} />
          <div><b>{q.nome}</b><small>{q.frase}</small><p>{q.efeito}</p><p>{q.custo ? `${conta}: ${dinheiro(q.custo)} por jogo` : 'Sem conta para pagar'}</p></div>
          <button disabled={usa || (!tem && c.dinheiro < q.preco)} onClick={() => (tem ? C.viver((x) => V.comprarBem(x, tipo, n), '') : setQuer(n))}>{usa ? (tipo === 'casa' ? 'Moro aqui' : 'Em uso') : tem ? 'Usar' : dinheiro(q.preco)}</button></li>); })}</ul>
    </>
  );
}

export function Luxos() {
  const c = useMinha(), [quer, setQuer] = useState<Luxo | null>(null), q = quer && LUXOS[quer];
  return (
    <>
      {q && <Compra nome={q.nome} preco={q.preco} saldo={c.dinheiro} foto={<Item k={quer} />} linhas={['Aparece na foto do seu perfil.', 'Você paga uma vez só. Não dá para vender depois.']} pronto="já está na sua foto." comprar={() => C.viver((x) => luxo(x, quer), '')} fechar={() => setQuer(null)} />}
      <p>É só para ostentar: tudo aparece na foto do seu perfil.</p>
      <ul className="bens itens">{(Object.keys(LUXOS) as Luxo[]).map((k) => { const x = LUXOS[k], tem = c.luxos.includes(k), usa = c.usa.includes(k); return (
        <li key={k} className={usa ? 'usa' : ''}><Item k={k} /><div><b>{x.nome}</b><small>{x.frase}</small></div>
          <button disabled={!tem && c.dinheiro < x.preco} onClick={() => (tem ? C.viver((y) => luxo(y, k), '') : setQuer(k))}>{usa ? 'Guardar' : tem ? 'Usar' : dinheiro(x.preco)}</button></li>); })}</ul>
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

const FAMILIA: Record<Familia, string> = { gols: 'Gols', passe: 'Passe e drible', partida: 'Partida', clube: 'Clube e títulos', selecao: 'Seleção', vida: 'Vida e dinheiro' };
const METAL: Record<Metal, string> = { bronze: 'Bronze', prata: 'Prata', ouro: 'Ouro', lenda: 'Lenda' };
const curto = (n: number) => Math.floor(n).toLocaleString('pt-BR');
export function Estrelas() {
  const n = estrelas(useMinha());
  return n ? <span className="estrelas" aria-label={`${n} ${n === 1 ? 'estrela' : 'estrelas'}`}>★{n}</span> : null;
}
export function Medalha({ q, ganha }: { q: Conquista; ganha: boolean }) {
  return <span className={`medalha ${ganha ? q.metal : 'fechada'}`} role="img" aria-label={ganha ? METAL[q.metal] : `${METAL[q.metal]}, ainda não ganha`}><Icone nome={ganha ? 'taca' : 'cadeado'} /></span>;
}
const TACA_T = { america: 'Copa América', copa: 'Copa do Mundo', clubes: 'Mundial de Clubes' } as const;
export function Trofeus() {
  const c = useMinha(), [f, setF] = useState<Familia>('gols'), tacas = c.historico.flatMap((h) => [h.titulo && `Série ${h.div}`, h.copa && 'Copa', h.liberta && 'América', h.champions && 'Champions', h.mundial && 'Mundial'].filter(Boolean).map((nome) => ({ nome, ano: h.ano, clube: h.clube })).concat(h.torneio ? [{ nome: TACA_T[h.torneio], ano: h.ano, clube: h.torneio === 'clubes' ? h.clube : BRASIL }] : []));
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
/** Conquista feita no jogo: aparece no canto e some sozinha. */
export function Aviso() {
  const id = C.useCarreira((s) => s.avisos[0]), q = id ? conquista(id) : undefined;
  useEffect(() => {
    if (!id) return;
    const t = setTimeout(C.passarAviso, 3200);
    return () => clearTimeout(t);
  }, [id]);
  return <div className="aviso-lugar" role="status">{q && <div className="feito-agora" key={q.id}><Medalha q={q} ganha /><span><small>Conquista</small><b>{q.nome}</b>{q.como}</span></div>}</div>;
}
export function NovasConquistas({ ids }: { ids: string[] }) {
  if (!ids.length) return null;
  const l = ids.map((id) => conquista(id)!).filter(Boolean), ordem = ['lenda', 'ouro', 'prata', 'bronze'];
  l.sort((a, b) => ordem.indexOf(a.metal) - ordem.indexOf(b.metal));
  return <ul className="novas" aria-label="Conquistas novas">{l.slice(0, 1).map((q) => <li key={q.id}><Medalha q={q} ganha /><span><b>{q.nome}</b>{l.length > 1 ? `e mais ${l.length - 1} na sala de troféus` : q.como}</span></li>)}</ul>;
}
