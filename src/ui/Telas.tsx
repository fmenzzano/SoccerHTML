import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { ORDEM_PELES, PELES } from '../data/aparencia';
import { clubeBase, deQuem, type ClubeBase } from '../data/clubes';
import { nomeJogador } from '../data/jogadores';
import { Ranking } from './Ranking';
import { Carta, Medidores } from './Carta';
import { Desempenho, EfeitosAtivos, Remedios } from './Desempenho';
import { CHUTEIRAS, SERIES } from '../data/chuteiras';
import { Bota } from './Bota';
import { NOME_ATRIBUTO, NOME_ESTILO, NOME_PESO, dinheiro, textoLinha } from '../data/textos';
import * as K from '../core/carreira';
import { caiEm, classificar, divisoesDe, playoffEm, pontos, sobeEm, type Divisao } from '../core/liga';
import { DATAS_CH, FASES_CH, LIGA_CH, PASSAM_CH, campeaoCh, hojeNaChampions, tabelaCh, vivoNaCh } from '../core/champions';
import { PAISES, divisao, paisDe } from '../data/europa';
import { DATAS_LIB, FASES_LIB, GRUPOS, VAGAS_LIB, campeaoLib, grupoDe, hojeNaLiberta, tabelaGrupo, vivoNaLib } from '../core/liberta';
import { estrangeiro } from '../data/mundo';
import { FASES, campanha, datasCopa, campeao, chaveDe, soma } from '../core/copa';
import { energiaNoFim, minutosPorLance, situacaoDaChance, type Posicao, type Postura } from '../core/partida';
import { Escudo } from './Escudo';
import { Icone } from './Icone';
import { Situacoes } from './Situacoes';
import { Bola, Camisa } from './Camisa';
import * as V from '../core/vida';
import { avisoDaVez, avisos } from '../core/avisos';
import { FATIA, artilharia, concorre, melhores, naLiga, valorPremio, type Lider, type TipoPremio } from '../core/premios';
import { MARCAS } from '../data/vida';
import { faltaAbrir, proximaAbertura } from '../core/abertura';
import { MORA, Mais } from './Mais';
import { SemPerna } from './SemPerna';
import { Atividade, Bens, Estrelas, MOTIVO, NovasConquistas, Semana, Trofeus, Treinos, Aviso } from './Atleta';
import { MetasFechadas, Podio } from './Metas';
import { Barra, Conta, Cresce, Falta, Folego } from './Barras';
import { CartaoPasso, Historico, Jornada } from './Jornada';
import { Paises } from './Paises';
import { Campinho } from './Campinho';
import { Convocacao, Duelo, depoisDoTorneio, TorneioNaTela, placarDe, tituloTorneio } from './Selecao';
import { FASES_T, GRUPOS_T, NOME_T } from '../core/torneio';
import { noTorneio } from '../core/selecao';
import { Dilema } from './Dilema';
import { EquipeParticular, Folgas, Investir, Negocios, VidaPessoal } from './Patrimonio';
import { TelaDisputa } from './Disputa';
import { ATE_A_REDE } from './jogada';
import { CORES_CABELO } from '../data/aparencia';
import { Compra } from './Compra';
import { Busto } from './Avatar';
import { CartaoVida } from './Patrimonio';
import { Visual, roupa } from './Visual';
import { Luxos } from './Atleta';
import { itemDe } from '../core/desempenho';
import * as C from './carreira';
import * as P from './pratica';
import * as L from './loja';

const useMinha = () => L.useLoja((s) => s.salvo.carreira);
const NOTA = (n: number) => n.toLocaleString('pt-BR', { minimumFractionDigits: 1 });
/** Nome da divisão no país onde você joga. */
const SERIE = (c: K.Carreira, d: string) => divisao(K.meuPais(c), d);

// ---------- Criação ----------

export function Criar() {
  const { rascunho: r } = C.useCarreira();
  const [escolher, setEscolher] = useState(false);
  const ok = C.nomeLimpo(r.nome).length >= 2;
  if (escolher) return (
    <div className="folha">
      <h1>Escolha o clube</h1>
      <p>Só time pequeno da segunda divisão abre a porta sem teste.</p>
      <Paises valor={r.pais} mudar={(pais) => C.editar({ pais })} />
      <div className="lista">
        {K.clubesIniciais(r.pais).map((c) => { const b = clubeBase(c.id); return (
          <button key={c.id} className="linha-clube" onClick={() => C.assinar(c.id)}><Escudo id={c.id} tam={38} /><span><b>{b.nome}</b>{b.cidade}</span><em>Força {c.forca}</em></button>
        ); })}
      </div>
      <div className="fim-folha"><button className="secundario" onClick={() => setEscolher(false)}>Voltar</button></div>
    </div>
  );
  return (
    <form className="folha" onSubmit={(e) => { e.preventDefault(); if (ok) C.comecarTeste(); }}>
      <h1>Seu jogador</h1>
      <label className="campo"><span>Nome na camisa</span>
        <input value={r.nome} maxLength={16} autoComplete="off" autoCapitalize="words" spellCheck={false} enterKeyHint="done" onChange={(e) => C.editar({ nome: e.target.value })} />
      </label>
      <fieldset><legend>Perna boa</legend>
        <div className="grupo">{(['direito', 'esquerdo'] as const).map((p) => <button type="button" key={p} aria-pressed={r.pe === p} onClick={() => C.editar({ pe: p })}><b>{p === 'direito' ? 'Direita' : 'Esquerda'}</b></button>)}</div>
      </fieldset>
      <fieldset><legend>Seu ponto forte</legend>
        <div className="grupo tres">{(Object.keys(NOME_ESTILO) as K.Estilo[]).map((e) => <button type="button" key={e} aria-pressed={r.estilo === e} onClick={() => C.editar({ estilo: e })}><b>{NOME_ESTILO[e][0]}</b><small>{NOME_ESTILO[e][1]}</small></button>)}</div>
      </fieldset>
      <fieldset><legend>Onde começar</legend><Paises valor={r.pais} mudar={(pais) => C.editar({ pais })} /></fieldset>
      <fieldset><legend>Tom de pele</legend>
        <div className="tons">{ORDEM_PELES.map((i, n) => <button type="button" key={i} aria-pressed={r.pele === i} aria-label={`Tom ${n + 1}`} style={{ background: PELES[i] }} onClick={() => C.editar({ pele: i })} />)}</div>
      </fieldset>
      <div className="fim-folha">
        <button className="principal" disabled={!ok}>Fazer o teste no clube</button>
        <button type="button" className="secundario" disabled={!ok} onClick={() => setEscolher(true)}>Escolher um clube</button>
        <button type="button" className="texto" onClick={L.irParaMenu}>Voltar</button>
      </div>
    </form>
  );
}

export function Contrato() {
  const c = useMinha()!, b = clubeBase(c.clube), t = C.useCarreira((s) => s.teste.marcas);
  const n = t.filter(Boolean).length;
  return (
    <div className="folha contrato">
      <div className="cartela">
        <Escudo id={c.clube} tam={92} />
        <h1>{b.nome}</h1>
        <p>{b.cidade}, {PAISES[K.meuPais(c)].ligas[K.meuClube(c).div]}</p>
        {t.length > 0 && <p>No teste você acertou <b>{n} de {C.TESTES}</b>. {n >= 3 ? 'O olheiro anotou seu nome.' : n >= 1 ? 'O clube viu potencial.' : 'Faltava gente no elenco. Deu sorte.'}</p>}
        <dl><div><dt>Salário por jogo</dt><dd>{dinheiro(c.salario)}</dd></div><div><dt>Por gol</dt><dd>{dinheiro(c.salario * 0.5)}</dd></div><div><dt>Por assistência</dt><dd>{dinheiro(c.salario * 0.3)}</dd></div></dl>
      </div>
      <div className="fim-folha"><button className="principal" onClick={() => C.abrir()}>Assinar contrato</button></div>
    </div>
  );
}

// ---------- Casa ----------

const ABAS: [C.Aba, string, string][] = [['inicio', 'Início', 'casa'], ['treinos', 'Evoluir', 'subir'], ['tabela', 'Tabela', 'tabela'], ['jornada', 'Carreira', 'taca'], ['mais', 'Mais', 'mais']];
export function Casa() {
  const c = useMinha()!, aba = C.useCarreira((s) => s.aba);
  const treinou = C.useCarreira((s) => s.atividade?.tipo === 'treino');
  const b = clubeBase(c.clube), novos = avisos(c), mora = aba === 'atividade' && treinou ? 'treinos' : MORA[aba] ?? aba;
  return (
    <div className="casa">
      <header className="cabeca">
        <button className="rosto" onClick={() => C.irAba('vida')} aria-label="Minha vida"><Busto {...roupa(c)} numero={undefined} /></button>
        <div><h1>{c.nome}<Estrelas /></h1><p>{b.nome}, {c.idade} anos</p></div>
        <strong className="caixa">{dinheiro(c.dinheiro)}</strong>
        <button className="redondo" onClick={L.irParaMenu} aria-label="Menu"><Icone nome="ajuste" /></button>
      </header>
      <main key={aba} className={aba === 'inicio' ? 'com-bola' : ''}>{mora === 'mais' && aba !== 'mais' && aba !== 'atividade' && <button className="volta" onClick={() => C.irAba('mais')}><Icone nome="seta" />Mais</button>}{aba === 'mais' ? <Mais /> : aba === 'inicio' ? <Inicio /> : aba === 'proximo' ? <Proximo /> : aba === 'tabela' ? <Tabela /> : aba === 'semana' ? <Semana /> : aba === 'treinos' ? <Treinos /> : aba === 'vida' ? <VidaPessoal /> : aba === 'atividade' ? <Atividade /> : aba === 'trofeus' ? <Trofeus /> : aba === 'visual' ? <Visual /> : aba === 'loja' ? <Loja /> : aba === 'situacoes' ? <Situacoes /> : <Jornada />}</main>
      {aba === 'inicio' && <BotaoJogar c={c} bola />}
      <nav>{ABAS.map(([k, n, i]) => (
        <button key={k} aria-current={mora === k ? 'page' : undefined} onClick={() => C.irAba(k)}><Icone nome={i} />{n}
          {novos.some((a) => (MORA[a.aba] ?? a.aba) === k) && <u aria-label="novidade" />}
        </button>))}</nav>
    </div>
  );
}

/** O botão que abre a partida. Sem perna, para e explica antes. */
function BotaoJogar({ c, bola }: { c: K.Carreira; bola?: boolean }) {
  const [semPerna, setSemPerna] = useState(false), texto = c.desfalque ? 'Ver o jogo' : 'Jogar', ir = () => (!c.desfalque && K.bancoHoje(c) === 'cansaco' ? setSemPerna(true) : C.jogar());
  return <>{bola ? <div className="gramado"><button onClick={ir}><span>{texto}</span><Bola /></button></div> : <button className="principal preso" onClick={ir}>{texto}</button>}
    {semPerna && <SemPerna c={c} fechar={() => setSemPerna(false)} />}</>;
}
/** O jogo de hoje em um cartão. Tocar mostra a comparação completa. */
function CartaoJogo({ c }: { c: K.Carreira }) {
  const j = K.proximoJogo(c), banco = K.bancoHoje(c), n = dificuldade(c), meu = K.meuTime(c).id, ids = j.mandante || j.comp === 'torneio' ? [meu, j.rival.id] : [j.rival.id, meu];
  return <button className="cartao-jogo" onClick={() => C.irAba('proximo')} aria-label={`Próximo jogo, ${nomeDoJogo(c)}: ${ids.map((id) => clubeBase(id).nome).join(' x ')}. ${NIVEL_JOGO[n]}. Ver detalhes`}>
    <small>{nomeDoJogo(c)}</small>
    <span>{ids.map((id, i) => <span key={id}><Escudo id={id} tam={46} /><b>{clubeBase(id).nome}</b>{i === 0 && <i>x</i>}</span>)}</span>
    {c.desfalque ? <em className="previsao banco">{c.desfalque.motivo === 'lesao' ? 'Você está machucado' : 'O técnico afastou você'}. O time vai sem você.</em> : banco ? <em className="previsao banco">{MOTIVO[banco]}</em> : <em>{j.comp !== 'torneio' && K.meuClube(c).j > 0 && `Você está em ${posicaoNaTabela(c, c.clube)}º. `}Jogo {NIVEL_JOGO[n]!.toLowerCase()}</em>}
  </button>;
}
function dificuldade(c: K.Carreira): number { const j = K.proximoJogo(c), d = j.rival.forca - K.meuTime(c).forca + (j.comp === 'torneio' ? 5 : 0); const t = d + (j.comp === 'torneio' ? 0 : K.durezaDoJogo(c) * 7); return t < -8 ? 0 : t < -3 ? 1 : t <= 3 ? 2 : t <= 8 ? 3 : 4; }

function Inicio() {
  const c = useMinha()!, novo = avisoDaVez(c);
  return (
    <>
      {c.dilema ? <Dilema /> : c.torneio && !c.torneio.visto && c.torneio.ano === c.ano && <Convocacao c={c} />}
      <section className="heroi">
        <Carta c={c} />
        <div><h2>{c.desfalque ? (c.desfalque.motivo === 'lesao' ? 'Machucado' : 'Afastado') : c.capitao ? 'Capitão e 10' : c.dez ? 'Camisa 10' : c.reserva ? 'Reserva' : 'Titular'}</h2><Medidores c={c} /></div>
      </section>
      <Remedios c={c} />
      <CartaoJogo c={c} />
      <CartaoPasso />
      {novo && <button className="alerta" onClick={() => C.irAba(novo.aba, novo.secao)}><b>{novo.titulo}</b>{novo.texto}</button>}
      <CartaoVida c={c} />
    </>
  );
}

const posicaoNaTabela = (c: K.Carreira, id: string) => classificar(c.clubes, c.clubes.find((x) => x.id === id)!.div).findIndex((x) => x.id === id) + 1;
const NIVEL_JOGO = ['Muito fácil', 'Fácil', 'Parelho', 'Difícil', 'Muito difícil'];
/** Nome do jogo: campeonato, fase da Copa ou perna do playoff. */
function nomeDoJogo(c: K.Carreira): string {
  const { comp, fase } = K.proximoJogo(c);
  return comp === 'torneio' ? `${NOME_T[c.torneio!.tipo]}, ${FASES_T[c.torneio!.tipo][fase]!.replace('Fase de grupos, ', 'grupo, ').toLowerCase()}` : comp === 'champions' ? `Champions, ${FASES_CH[fase]!.toLowerCase()}` : comp === 'copa' ? `${PAISES[K.meuPais(c)].copa}, ${FASES[fase]!.toLowerCase()}` : comp === 'playoff' ? `Playoff de acesso, ${fase ? 'volta' : 'ida'}` : comp === 'liberta' ? `Libertadores, ${FASES_LIB[fase]!.replace('Fase de grupos, ', 'grupo, ').toLowerCase()}` : comp === 'mundial' ? `Mundial, ${fase ? 'final' : 'semifinal'}` : `${PAISES[K.meuPais(c)].ligas[K.meuClube(c).div]}, rodada ${c.rodada + 1}`;
}
/** O que o mata-mata exige hoje. */
function regraDoJogo(c: K.Carreira): string {
  const { comp, fase } = K.proximoJogo(c);
  if (comp === 'torneio' && fase < GRUPOS_T) return `São três jogos no grupo. Os dois primeiros passam${c.torneio!.tipo === 'copa' ? ', e os oito melhores terceiros também' : ''}.`;
  if (comp === 'liberta' && fase < GRUPOS) return 'São três jogos no grupo. Os dois primeiros passam.';
  if (comp === 'champions' && fase < LIGA_CH) return `São quatro jogos em uma tabela só. Os ${PASSAM_CH} primeiros passam.`;
  if (comp !== 'playoff' && comp !== 'liga') return 'Jogo único. Empate leva para os pênaltis.';
  if (comp === 'liga') return '';
  const k = c.playoff!.chaves.find((x) => x.melhor === c.clube || x.pior === c.clube)!, sou = k.melhor === c.clube, [m, p] = soma(k), saldo = sou ? m - p : p - m;
  const vantagem = sou ? 'Empate na soma classifica vocês, pela campanha.' : 'Empate na soma classifica o rival, pela campanha.';
  if (!fase) return `São dois jogos. ${vantagem}`;
  const precisa = sou ? -saldo : 1 - saldo;
  return `Ida: ${sou ? m : p} x ${sou ? p : m}. ${precisa <= -1 ? `Dá para perder por ${-precisa}.` : precisa === 0 ? 'O empate basta.' : `Precisa vencer${precisa > 1 ? ` por ${precisa}` : ''}.`}`;
}
const paisDoClube = (id: string) => estrangeiro(id)?.pais ?? 'Brasil';
function Proximo() {
  const c = useMinha()!, j = K.proximoJogo(c), eu = K.meuTime(c), e = V.energiaNoJogo(c, j.mandante), banco = K.bancoHoje(c), tira = V.viagem(c, j.mandante);
  const extra = [...(V.livres(c) && c.energia < 100 ? ['descanso'] : []), ...(tira ? ['viagem'] : [])];
  const ids = j.mandante || j.comp === 'torneio' ? [eu.id, j.rival.id] : [j.rival.id, eu.id];
  const n = dificuldade(c);
  const [a0, b0] = [eu, j.rival], fora = c.clubes.some((x) => x.id === j.rival.id) ? undefined : { pais: paisDoClube(j.rival.id) }, regra = regraDoJogo(c);
  const linhas: [string, (x: typeof eu) => number][] = [...(a0.div === b0.div && !fora ? [['Posição', (x) => posicaoNaTabela(c, x.id)] as [string, (x: typeof eu) => number]] : []), ...(regra ? [] : [['Pontos', pontos]] as [string, (x: typeof eu) => number][]), ...(fora ? [] : [['Gols feitos', (x) => x.gp], ['Gols sofridos', (x) => x.gc]] as [string, (x: typeof eu) => number][]), ['Força do time', (x) => x.forca]];
  const [a, b] = ids.map((id) => (id === eu.id ? eu : j.rival)) as [typeof eu, typeof eu];
  return (
    <section className="proximo">
      <p>{nomeDoJogo(c)}{j.comp === 'liga' && ` de ${K.rodadasDaLiga(c)}`}{(j.classico || NOME_PESO[j.peso]) && <b>{j.classico ? 'Clássico da cidade' : NOME_PESO[j.peso]}</b>}</p>
      {c.desfalque ? <p className="previsao banco">{c.desfalque.motivo === 'lesao' ? 'Você está machucado' : 'O técnico afastou você'}: fora {c.desfalque.jogos === 1 ? 'deste jogo' : `dos próximos ${c.desfalque.jogos} jogos`}. O time vai sem você.</p> : banco && <p className="previsao banco">{MOTIVO[banco]}</p>}
      {regra && <p className="regra">{regra}</p>}
      <div className="duelo">{ids.map((id) => <div key={id}><Escudo id={id} tam={78} /><b>{clubeBase(id).nome}</b><small>{fora ? `${paisDoClube(id)}, ` : a0.div !== b0.div ? `${SERIE(c, c.clubes.find((x) => x.id === id)!.div)}, ` : ''}{K.campoNeutro(j) ? 'campo neutro' : id === ids[0] ? (a0.div === b0.div && !fora ? 'Em casa' : 'em casa') : a0.div === b0.div && !fora ? 'Visitante' : 'fora'}</small></div>)}</div>
      <table className="comparar"><tbody><tr className="nomes"><td>{nomeJogador(a.craque)}</td><th scope="row">Destaque</th><td>{nomeJogador(b.craque)}</td></tr>{linhas.map(([nome, f]) => <tr key={nome}><td>{f(a)}{nome === 'Posição' && 'º'}</td><th scope="row">{nome}</th><td>{f(b)}{nome === 'Posição' && 'º'}</td></tr>)}</tbody></table>
      <div className="dificuldade"><span>Dificuldade</span><i aria-hidden="true">{NIVEL_JOGO.map((x, i) => <u key={x} className={i <= n ? 'on' : ''} />)}</i><b>{NIVEL_JOGO[n]}</b></div>
      {!c.desfalque && K.marcadoPorDois(c) && <p className="dobrada"><b>Marcação dobrada.</b> Vão pôr dois em cima de você: menos chute, mais companheiro livre.</p>}
      <Barra v={e} baixo={V.VIDA.bancoEnergia} rotulo={`Sua energia no jogo${extra.length ? `, com ${extra.join(' e ')}` : ''}`} />
      <EfeitosAtivos c={c} />
      {noTorneio(c) && <button className="secundario" onClick={() => C.irAba('tabela', 'torneio')}>Ver grupos e próximos jogos</button>}
      <BotaoJogar c={c} />
    </section>
  );
}

function Tabela() {
  const c = useMinha()!;
  const minhaDiv = K.meuClube(c).div;
  const pais = K.meuPais(c), br = pais === 'BR', novos = avisos(c), abre = C.useCarreira((x) => x.secao), [ver, setVer] = useState<'times' | 'gols' | 'notas' | 'ranking'>(abre === 'gols' || abre === 'notas' || abre === 'ranking' ? abre : 'times');
  useEffect(() => { C.marcarVisto('tabela', ver); }, [ver]);
  // O torneio do meio do ano aparece no ano em que acontece, e abre primeiro enquanto você está nele.
  const torneio = c.torneio && c.torneio.ano === c.ano ? c.torneio : null;
  const [aba, setAba] = useState<Divisao | 'copa' | 'america' | 'champions' | 'torneio'>(torneio && (abre === 'torneio' || noTorneio(c)) ? 'torneio' : minhaDiv), div = aba === 'copa' || aba === 'america' || aba === 'champions' || aba === 'torneio' ? minhaDiv : aba;
  const abas = <>{torneio && <div className="grupo um"><button aria-pressed={aba === 'torneio'} onClick={() => setAba('torneio')}><b>{NOME_T[torneio.tipo]}</b></button></div>}<div className={`grupo ${br ? 'cinco' : 'quatro'}`}>{[...divisoesDe(pais), 'copa' as const, br ? 'america' as const : 'champions' as const].map((d) => <button key={d} aria-pressed={d === aba} onClick={() => setAba(d)}><b>{d === 'copa' ? (pais === 'POR' ? 'Taça' : 'Copa') : d === 'america' ? 'América' : d === 'champions' ? 'Europa' : br ? SERIE(c, d) : d === 'A' ? '1ª div.' : '2ª div.'}</b></button>)}</div></>;
  if (aba === 'torneio' && torneio) return <>{abas}<TorneioNaTela t={torneio} key={`${torneio.ano}${torneio.fase}`} nome={c.nome} /></>;
  if (aba === 'copa') return <>{abas}<Copa /></>;
  if (aba === 'america') return <>{abas}<America /></>;
  if (aba === 'champions') return <>{abas}<Europa /></>;
  const t = classificar(c.clubes, div);
  return (
    <>
      {abas}
      <div className="grupo quatro">{([['times', 'Times'], ['gols', 'Gols'], ['notas', 'Notas'], ['ranking', 'Ranking']] as const).map(([k, n]) => <button key={k} aria-pressed={ver === k} onClick={() => setVer(k)}><b>{n}</b>{novos.some((a) => a.aba === 'tabela' && a.secao === k) && <u aria-label="novidade" />}</button>)}</div>
      {ver === 'ranking' ? <Ranking c={c} /> : ver !== 'times' ? <Lideres c={c} div={div} tipo={ver} /> : <>
      {c.playoff && div === 'B' && <Playoffs />}
      <table><thead><tr><th>Clube</th><th>P</th><th>J</th><th>V</th><th>SG</th></tr></thead>
        <tbody>{t.map((x, i) => (
          <tr key={x.id} className={`${x.id === c.clube ? 'eu' : ''} ${div === 'A' && i < (br ? VAGAS_LIB : PAISES[pais].vagas) ? 'america' : sobeEm(div, i + 1, pais) ? 'sobe' : playoffEm(div, i + 1, pais) ? 'joga' : ''} ${caiEm(div, i + 1, t.length, pais) ? 'cai' : ''}`}>
            <td><i>{i + 1}</i><Escudo id={x.id} tam={20} />{clubeBase(x.id).nome}</td><td>{pontos(x)}</td><td>{x.j}</td><td>{x.v}</td><td>{x.gp - x.gc}</td></tr>))}</tbody></table>
      <p className="legenda">{div === 'A' && <span className="america">{br ? 'Libertadores' : 'Champions'}</span>}{div !== 'A' && <span className="sobe">Sobe</span>}{br && div === 'B' && <span className="joga">Playoff</span>}{(br ? div !== 'C' : div === 'A') && <span className="cai">Cai</span>}</p>
      <h2>Quanto paga</h2>
      <Paga div={div} clube={c.clube} tipos={['campeao', 'vice', 'terceiro', 'artilheiro', 'melhor']} /></>}
    </>
  );
}

const NOTA2 = (n: number) => n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const NOME_PREMIO: Record<TipoPremio, string> = { campeao: 'Campeão', vice: '2º lugar', terceiro: '3º lugar', acesso: 'Acesso', artilheiro: 'Artilheiro', melhor: 'Melhor jogador' };
function Paga({ div, clube, tipos }: { div: Divisao; clube: string; tipos: (keyof typeof FATIA)[] }) {
  return <ul className="paga">{tipos.map((t) => <li key={t}>{NOME_PREMIO[t]}<b>{dinheiro(valorPremio(t, div, clube))}</b></li>)}</ul>;
}
/** Artilheiros ou melhores notas. Se você não está entre os dez, a sua linha vem no fim. */
function Lideres({ c, div, tipo }: { c: K.Carreira; div: Divisao; tipo: 'gols' | 'notas' }) {
  const gols = tipo === 'gols', l = gols ? artilharia(c, div) : melhores(c, div), meu = l.findIndex((x) => x.eu), minha = K.meuClube(c).div === div;
  const linha = (x: Lider, i: number) => <li key={`${x.id}${x.eu}`} className={x.eu ? 'eu' : ''}><i>{i + 1}</i><Escudo id={x.id} tam={22} /><span>{x.eu ? c.nome : nomeJogador(x.craque)}<small>{clubeBase(x.id).nome}</small></span><b>{gols ? x.v : NOTA2(x.v)}</b></li>;
  return (
    <><p>{gols ? 'Gols só neste campeonato. Quem termina na frente leva o prêmio de artilheiro.' : 'Média das notas neste campeonato. Quem termina na frente é o melhor jogador.'}</p>
      {!gols && minha && naLiga(c).jogos > 0 && !concorre(c) && <p className="previsao banco">Você precisa jogar metade das rodadas para concorrer.</p>}
      {l.length === 0 || l[0]!.v === 0 ? <p>O campeonato ainda vai começar. A lista aparece depois da primeira rodada.</p> : <ol className="artilharia lideres">{l.slice(0, 10).map(linha)}{meu >= 10 && linha(l[meu]!, meu)}</ol>}
      <Paga div={div} clube={c.clube} tipos={[gols ? 'artilheiro' : 'melhor']} /></>
  );
}

function Copa() {
  const c = useMinha()!, q = c.copa, { venceu, vivo } = campanha(q, c.clube), dono = campeao(q), minha = chaveDe(q, c.clube), falta = (datasCopa(K.meuPais(c))[q.fase] ?? 0) - c.rodada, espera = q.fase === 0 && !!q.isentos?.includes(c.clube);
  const caminho = q.resultados.map((r, i) => [i, r.find((x) => x.a === c.clube || x.b === c.clube)] as const).filter((x) => x[1]);
  const [ver, setVer] = useState(Math.min(q.fase, FASES.length - 1)), jogos = q.resultados[ver];
  return (
    <>
      <section className="copa-topo"><Icone nome="taca" /><div><h2>{PAISES[K.meuPais(c)].copa}</h2><p>{dono ? (dono === c.clube ? 'A taça é de vocês!' : `Campeão: ${clubeBase(dono).nome}.`) : !vivo ? `Seu clube parou: ${FASES[venceu]!.toLowerCase()}.` : espera ? 'Vocês entram na segunda fase.' : `${FASES[q.fase]}: ${falta > 0 ? `daqui a ${falta} ${falta === 1 ? 'rodada' : 'rodadas'}` : 'é o próximo jogo'}.`}</p></div></section>
      {(caminho.length > 0 || minha) && <><h2>Seu caminho</h2><ul className="chaves">{caminho.map(([i, x]) => <Duelo key={i} a={x!.a} b={x!.b} meio={placarDe(x!)} passa={x!.passa} eu={c.clube} />)}{minha && <Duelo a={minha[0]} b={minha[1]} meio="x" eu={c.clube} />}</ul></>}
      <div className="passa-fase"><button onClick={() => setVer(ver - 1)} disabled={ver === 0} aria-label="Fase anterior">‹</button><h2>{FASES[ver]}</h2><button onClick={() => setVer(ver + 1)} disabled={ver >= Math.min(q.fase, FASES.length - 1)} aria-label="Próxima fase">›</button></div>
      <ul className="chaves" key={ver}>{jogos ? jogos.map((x) => <Duelo key={x.a} a={x.a} b={x.b} meio={placarDe(x)} passa={x.passa} eu={c.clube} />) : q.chaves.map(([a, b]) => <Duelo key={a} a={a} b={b} meio="x" eu={c.clube} />)}</ul>
    </>
  );
}
function America() {
  const c = useMinha()!, l = c.liberta, meu = grupoDe(l, c.clube), dono = campeaoLib(l), minha = hojeNaLiberta(l, c.clube), falta = (DATAS_LIB[l.fase] ?? 0) - c.rodada;
  // Os três jogos do grupo ficam em uma página só; depois, uma por fase.
  const paginas = ['Fase de grupos', ...FASES_LIB.slice(GRUPOS)], hoje = Math.max(0, Math.min(l.fase - GRUPOS + 1, paginas.length - 1));
  const [ver, setVer] = useState(hoje), jogos = l.resultados[GRUPOS - 1 + ver];
  const caminho = l.resultados.map((r) => r.find((x) => x.a === c.clube || x.b === c.clube)).filter((x) => !!x);
  const grupos = l.grupos.map((g, i) => ({ g, letra: 'ABCDEFGH'[i]! })).sort((a, b) => Number(b.g === meu) - Number(a.g === meu));
  return (
    <>
      {c.mundial && <><h2>Mundial</h2><ul className="chaves"><Duelo a={c.clube} b={c.mundial.rivais[c.mundial.jogo]!} meio="x" eu={c.clube} /></ul></>}
      <section className="copa-topo"><Icone nome="taca" /><div><h2>Libertadores</h2><p>{dono ? (dono === c.clube ? 'A América é de vocês!' : `Campeão: ${clubeBase(dono).nome}.`) : !meu ? 'Seu clube não está nela. A vaga vem com os seis primeiros da Série A ou com a Copa do Brasil.' : !vivoNaLib(l, c.clube) ? 'Seu clube já caiu neste ano.' : `${FASES_LIB[l.fase]}: ${falta > 0 ? `daqui a ${falta} ${falta === 1 ? 'rodada' : 'rodadas'}` : 'é o próximo jogo'}.`}</p></div></section>
      {(caminho.length > 0 || minha) && <><h2>Seu caminho</h2><ul className="chaves">{caminho.map((x, i) => <Duelo key={i} a={x.a} b={x.b} meio={placarDe(x)} {...(x.passa ? { passa: x.passa } : {})} eu={c.clube} />)}{minha && <Duelo a={minha[0]} b={minha[1]} meio="x" eu={c.clube} />}</ul></>}
      <div className="passa-fase"><button onClick={() => setVer(ver - 1)} disabled={ver === 0} aria-label="Fase anterior">‹</button><h2>{paginas[ver]}</h2><button onClick={() => setVer(ver + 1)} disabled={ver >= hoje} aria-label="Próxima fase">›</button></div>
      {ver === 0 ? <ul className="grupos">{grupos.map(({ g, letra }) => <li key={letra} className={g === meu ? 'meu-grupo' : ''}><h3>Grupo {letra}<small>pontos, saldo</small></h3>{tabelaGrupo(l, g).map((x, i) => <p key={x.id} className={i < 2 ? 'passa' : ''}><Escudo id={x.id} tam={18} /><span>{clubeBase(x.id).nome}</span><b>{x.pontos}</b><em>{x.saldo}</em></p>)}</li>)}</ul>
        : <ul className="chaves" key={ver}>{jogos ? jogos.map((x) => <Duelo key={x.a} a={x.a} b={x.b} meio={placarDe(x)} passa={x.passa} eu={c.clube} />) : l.chaves.map(([a, b]) => <Duelo key={a} a={a} b={b} meio="x" eu={c.clube} />)}</ul>}
    </>
  );
}
function Europa() {
  const c = useMinha()!, q = c.champions, dentro = q.clubes.includes(c.clube), dono = campeaoCh(q), minha = hojeNaChampions(q, c.clube), falta = (DATAS_CH[q.fase] ?? 0) - c.rodada;
  const paginas = ['Fase de liga', ...FASES_CH.slice(LIGA_CH)], hoje = Math.max(0, Math.min(q.fase - LIGA_CH + 1, paginas.length - 1));
  const [ver, setVer] = useState(hoje), jogos = q.resultados[LIGA_CH - 1 + ver];
  const caminho = q.resultados.map((r) => r.find((x) => x.a === c.clube || x.b === c.clube)).filter((x) => !!x);
  return (
    <>
      {c.mundial && <><h2>Mundial</h2><ul className="chaves"><Duelo a={c.clube} b={c.mundial.rivais[c.mundial.jogo]!} meio="x" eu={c.clube} /></ul></>}
      <section className="copa-topo"><Icone nome="taca" /><div><h2>Champions League</h2><p>{dono ? (dono === c.clube ? 'A Europa é de vocês!' : `Campeão: ${clubeBase(dono).nome}.`) : !dentro ? `Seu clube não está nela. A vaga é dos ${PAISES[K.meuPais(c)].vagas} primeiros da 1ª divisão.` : !vivoNaCh(q, c.clube) ? 'Seu clube já caiu neste ano.' : `${FASES_CH[q.fase]}: ${falta > 0 ? `daqui a ${falta} ${falta === 1 ? 'rodada' : 'rodadas'}` : 'é o próximo jogo'}.`}</p></div></section>
      {(caminho.length > 0 || minha) && <><h2>Seu caminho</h2><ul className="chaves">{caminho.map((x, i) => <Duelo key={i} a={x.a} b={x.b} meio={placarDe(x)} {...(x.passa ? { passa: x.passa } : {})} eu={c.clube} />)}{minha && <Duelo a={minha[0]} b={minha[1]} meio="x" eu={c.clube} />}</ul></>}
      <div className="passa-fase"><button onClick={() => setVer(ver - 1)} disabled={ver === 0} aria-label="Fase anterior">‹</button><h2>{paginas[ver]}</h2><button onClick={() => setVer(ver + 1)} disabled={ver >= hoje} aria-label="Próxima fase">›</button></div>
      {ver === 0 ? <><table><thead><tr><th>Clube</th><th>P</th><th>J</th><th>SG</th></tr></thead><tbody>{tabelaCh(q).map((x, i) => <tr key={x.id} className={`${x.id === c.clube ? 'eu' : ''} ${i < PASSAM_CH ? 'sobe' : ''}`}><td><i>{i + 1}</i><Escudo id={x.id} tam={20} />{clubeBase(x.id).nome}</td><td>{x.pontos}</td><td>{x.jogos}</td><td>{x.saldo}</td></tr>)}</tbody></table><p className="legenda"><span className="sobe">Passa</span></p></>
        : <ul className="chaves" key={ver}>{jogos ? jogos.map((x) => <Duelo key={x.a} a={x.a} b={x.b} meio={placarDe(x)} passa={x.passa} eu={c.clube} />) : q.chaves.map(([a, b]) => <Duelo key={a} a={a} b={b} meio="x" eu={c.clube} />)}</ul>}
    </>
  );
}
function Playoffs() {
  const c = useMinha()!;
  return <><h2>Playoffs de acesso</h2><ul className="chaves">{c.playoff!.chaves.map((k) => { const [m, p] = soma(k); return <Duelo key={k.melhor} a={k.melhor} b={k.pior} meio={k.jogos.length ? `${m} x ${p}` : 'x'} eu={c.clube} />; })}</ul></>;
}

const SECOES = [['chuteiras', 'Chuteiras'], ['performance', 'Performance'], ['casa', 'Moradia'], ['carro', 'Carro'], ['luxo', 'Luxo'], ['praia', 'Folga'], ['negocios', 'Negócios'], ['investir', 'Investir'], ['equipe', 'Equipe']] as const;
const listar = (l: string[]) => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} e ${l.at(-1)}`;
function Loja() {
  const c = useMinha()!, abre = C.useCarreira((x) => x.secao), aberta = proximaAbertura(c), secoes = SECOES.filter(([k]) => !faltaAbrir(c, k)), [s, setS] = useState<(typeof SECOES)[number][0]>(secoes.find(([k]) => k === abre)?.[0] ?? 'chuteiras'), novos = avisos(c);
  useEffect(() => { C.marcarVisto('loja', s); }, [s]);
  return <><div className={`grupo ${secoes.length > 2 ? 'quatro' : ''} secoes-loja`}>{secoes.map(([k, n]) => <button key={k} aria-pressed={s === k} onClick={() => setS(k)}><b>{n}</b>{novos.some((a) => a.aba === 'loja' && a.secao === k) && <u aria-label="novidade" />}</button>)}</div>{s === 'chuteiras' ? <Chuteiras /> : s === 'performance' ? <Desempenho /> : s === 'luxo' ? <Luxos /> : s === 'praia' ? <Folgas /> : s === 'negocios' ? <Negocios /> : s === 'investir' ? <Investir /> : s === 'equipe' ? <EquipeParticular /> : <Bens tipo={s} />}{aberta && <p className="explica">{listar(aberta.blocos.map((k) => SECOES.find(([q]) => q === k)![1]))} {aberta.blocos.length === 1 ? 'abre' : 'abrem'} daqui a {aberta.falta} {aberta.falta === 1 ? 'jogo' : 'jogos'}.</p>}</>;
}
/** Por série e, dentro dela, da mais simples à mais cara. */
const RANQUE = [...CHUTEIRAS].sort((a, b) => a.preco - b.preco);
function Chuteiras() {
  const c = useMinha()!, calcada = CHUTEIRAS.find((q) => q.id === c.calcada) ?? CHUTEIRAS[0]!, [quer, setQuer] = useState<(typeof RANQUE)[number] | null>(null);
  return <>{quer && <Compra nome={quer.nome} preco={quer.preco} saldo={c.dinheiro} foto={<Bota id={quer.id} />} linhas={[Object.keys(quer.bonus).length === K.ATRIBUTOS.length ? `Todos os atributos +${Math.min(...Object.values(quer.bonus))}` : Object.entries(quer.bonus).map(([k, v]) => `${NOME_ATRIBUTO[k as K.Atributo]} ${v > 0 ? '+' : ''}${v}`).join(', '), quer.frase, 'Você paga uma vez só.']} pronto="já está no pé." comprar={() => C.comprar(quer.id)} fechar={() => setQuer(null)} />}<section className="no-pe"><Bota id={calcada.id} /><div><small>No pé</small><b>{calcada.nome}</b><span>{calcada.frase}</span></div><p><b>{c.chuteiras.length} de {CHUTEIRAS.length}</b> na coleção</p></section>{SERIES.map(([serie, titulo]) => { const l = RANQUE.filter((q) => q.serie === serie); return <section key={serie} className={`serie s-${serie}`}><h2>{titulo}<small>{l.filter((q) => c.chuteiras.includes(q.id)).length} de {l.length}</small></h2><ul className="chuteiras">{l.map((q) => {
    const tem = c.chuteiras.includes(q.id), usa = c.calcada === q.id;
    return (
      <li key={q.id} className={usa ? 'usa' : ''}><Bota id={q.id} />
        <div><b>{q.nome}</b><p>{Object.keys(q.bonus).length === K.ATRIBUTOS.length ? <em className="mais">Todos os atributos +{Math.min(...Object.values(q.bonus))}</em> : Object.entries(q.bonus).map(([k, v]) => <em key={k} className={v > 0 ? 'mais' : 'menos'}>{NOME_ATRIBUTO[k as K.Atributo]} {v > 0 ? '+' : ''}{v}</em>)}</p></div>
        <button disabled={usa || (!tem && c.dinheiro < q.preco)} onClick={() => (tem ? C.comprar(q.id) : setQuer(q))}>{usa ? 'No pé' : tem ? 'Calçar' : dinheiro(q.preco)}</button></li>
    );
  })}</ul></section>; })}</>;
}

// ---------- Partida ----------

/** Barra que pende para quem está melhor no jogo. */
function Momento({ v }: { v: number }) {
  const n = v > 45 ? 'Só dá nós' : v > 15 ? 'Estamos melhor' : v < -45 ? 'Pressão deles' : v < -15 ? 'Eles estão melhor' : 'Jogo equilibrado';
  return <div className="momento" role="meter" aria-label="Momento" aria-valuenow={Math.round(v)} aria-valuemin={-100} aria-valuemax={100}><span>Momento</span><i><b className={v < 0 ? 'baixo' : ''} style={v < 0 ? { right: '50%', width: `${-v / 2}%` } : { left: '50%', width: `${v / 2}%` }} /></i><em>{n}</em></div>;
}

const POSICOES: [Posicao, string, string][] = [['recuado', 'Recuado', 'mais passe'], ['meio', 'Meio', 'equilíbrio'], ['avancado', 'Avançado', 'mais chute']];
const POSTURAS: [Postura, string, string][] = [['poupar', 'Poupar', 'menos lances'], ['normal', 'Normal', 'equilíbrio'], ['tudo', 'Dar tudo', 'mais lances']];
/** Fim de jogo: o botão se enche em 3,5 s e segue sozinho. Tocar vai na hora. */
function Contagem() {
  useEffect(() => { const t = setTimeout(C.terminar, 3500); return () => clearTimeout(t); }, []);
  return <button className="principal contagem" onClick={C.terminar}><i aria-hidden="true" /><span>Ver resultado</span></button>;
}

/** Vinheta do gol: cobre o campinho com a cor de quem marcou, e o número vira. */
export function GolNaTv({ lados, de, nosso, quem }: { lados: readonly (readonly [ClubeBase, number])[]; de: ClubeBase; nosso: boolean; quem: string }) {
  return (
    <div className={`gol-tv ${nosso ? 'nosso' : 'deles'}`} role="status" style={{ '--c1': de.c1, '--c2': de.c2 } as CSSProperties}>
      <i /><i /><div><strong>{nosso ? 'GOOOL!' : `Gol ${deQuem(de.nome)}`}</strong>
        <p>{lados.map(([k, n], i) => <span key={k.id} className={i ? 'dir' : ''}><Escudo id={k.id} tam={58} />{k === de ? <b className="troca"><s>{n - 1}</s><u>{n}</u></b> : <b>{n}</b>}</span>)}</p><em>{quem}</em></div>
    </div>
  );
}

export function Partida() {
  const c = useMinha(), p = c?.partida, [disputa, setDisputa] = useState(!!p?.disputa);
  if (!c || !p) return null;
  return disputa && p.disputa ? <DisputaDaCarreira c={c} /> : <Jogo90 naDisputa={() => setDisputa(true)} />;
}
function DisputaDaCarreira({ c }: { c: K.Carreira }) {
  const p = c.partida!, rapido = C.useCarreira((s) => s.rapido), calmo = L.useLoja((s) => s.salvo.opcoes.reduzir), { rival } = K.proximoJogo(c), eu = clubeBase(K.meuTime(c).id), el = clubeBase(rival.id);
  return <><TelaDisputa p={p} nos={{ base: eu, craque: nomeJogador(K.meuTime(c).craque) }} eles={{ base: el, craque: nomeJogador(rival.craque) }} eu={c.nome} cores={C.coresRival(eu, el)} pele={c.pele} cabelo={CORES_CABELO[c.aparencia.cor]![1]} vel={K.emCampo(c, p.energia).velocidade}
    rapido={rapido} calmo={calmo} titulo={`${nomeDoJogo(c)}. Empate em ${p.nos} x ${p.eles}.`} velocidade={C.velocidade} minuto={C.minuto} abrir={C.abrirChance} fim={<Contagem />} /><Aviso /></>;
}
/** A mesma disputa, fora da carreira, na aba Lances. */
export function DisputaDeExemplo() {
  const { disputa: p, clubes } = P.usePratica(), c = useMinha(), rapido = C.useCarreira((s) => s.rapido), calmo = L.useLoja((s) => s.salvo.opcoes.reduzir), [eu, el] = [clubeBase(clubes[0]), clubeBase(clubes[1])];
  if (!p) return null;
  return <TelaDisputa key={p.seed} p={p} nos={{ base: eu, craque: c ? nomeJogador(K.meuClube(c).craque) : 'Juninho' }} eles={{ base: el, craque: 'Tião' }} eu={c?.nome ?? 'Camisa 10'} cores={C.coresRival(eu, el)} pele={c?.pele ?? 2} cabelo={CORES_CABELO[c?.aparencia.cor ?? 0]![1]} vel={60}
    rapido={rapido} calmo={calmo} titulo="Exemplo: nada aqui conta para a carreira." velocidade={C.velocidade} minuto={P.cobrancaDaDisputa} abrir={P.baterNaDisputa} sair={P.sairDaPratica}
    fim={<><button className="principal" onClick={P.denovoDisputa}>De novo</button><button className="texto" onClick={P.sairDaPratica}>Outras situações</button></>} />;
}
const TOQUE_QUE_SOBRA = 700;
function Jogo90({ naDisputa }: { naDisputa: () => void }) {
  const chegou = useRef(C.atual()?.partida?.min ?? 0);
  const c = useMinha(), rapido = C.useCarreira((s) => s.rapido), calmo = L.useLoja((s) => s.salvo.opcoes.reduzir), p = c?.partida;
  const aberta = p?.aberta ?? null, min = p?.min ?? 0, fim = p?.fim ?? true, ultima = p?.linhas[p.linhas.length - 1];
  const gol = p?.linhas.slice(-2).find((l) => l.min === min && (l.tipo === 'golNosso' || l.tipo === 'golEmbalo' || l.tipo === 'golDeles' || l.tipo === 'golContra')), frase = ultima?.min === min, emDisputa = !!p?.disputa;
  // "Voltar ao jogo" fica em cima destes botões: o toque que sobra do lance não pode mudar a posição nem o esforço.
  const [solto, setSolto] = useState(false);
  useEffect(() => { const t = setTimeout(() => setSolto(true), TOQUE_QUE_SOBRA); return () => clearTimeout(t); }, []);
  const [abertura, setAbertura] = useState(min === 0), ritmo = rapido ? 1.9 : 1;
  // O placar e a narração esperam a bola bater na rede. Quem volta para a tela já viu esse minuto.
  const [viu, setViu] = useState(min), suspense = !!gol && viu !== min, festa = !!gol && !suspense && viu > 0 && chegou.current !== min;
  useEffect(() => {
    if (!abertura) return;
    const t = setTimeout(() => setAbertura(false), 1600);
    return () => clearTimeout(t);
  }, [abertura]);
  useEffect(() => {
    if (fim || abertura) return;
    // O empate no último minuto é visto até o fim antes da tela dos pênaltis.
    if (emDisputa) { const t = setTimeout(naDisputa, (gol ? ATE_A_REDE + 2400 : 1700) / ritmo); return () => clearTimeout(t); }
    // Para em cada frase o tempo de ler; corre quando nada acontece.
    const t = setTimeout(aberta !== null ? C.abrirChance : C.minuto, aberta !== null ? 1100 : gol ? (ATE_A_REDE + 2400) / ritmo : (frase ? 1150 : 170) / (rapido ? 2.6 : 1));
    return () => clearTimeout(t);
  }, [min, aberta, fim, rapido, ritmo, gol, frase, abertura, emDisputa, naDisputa]);
  useEffect(() => {
    if (!gol || viu === min) return;
    const t = setTimeout(() => { setViu(min); C.somDoGol(gol.quem === 'nos'); }, ATE_A_REDE / ritmo);
    return () => clearTimeout(t);
  }, [gol, viu, min, ritmo]);
  // Mesmo lance que a cena vai abrir: o que se vê de cima é o que se joga.
  const sit = useMemo(() => (c && p && p.aberta !== null ? situacaoDaChance(p, K.emCampo(c, p.energia).velocidade) : null), [c, p]);
  if (!c || !p) return null;
  const { rival } = K.proximoJogo(c), k = K.meuTime(c), eu = clubeBase(k.id), el = clubeBase(rival.id), [c2, r2] = C.coresRival(eu, el);
  const v = { eu: c.nome, nos: eu.nome, eles: el.nome, colega: nomeJogador(k.craque), rival: nomeJogador(rival.craque) };
  // Em gol, o nome é o de quem vai para a artilharia.
  const fez = (l: { gol?: boolean; min: number; quem: string }) => { const deles = l.quem === 'eles', q = deles ? rival : k; return nomeJogador(l.gol ? K.autor(q, p, l.min) : q.craque); };
  const nosJa = p.nos - (suspense && gol.quem === 'nos' ? 1 : 0), elesJa = p.eles - (suspense && gol.quem === 'eles' ? 1 : 0);
  const lados = p.mandante ? [[eu, nosJa], [el, elesJa]] as const : [[el, elesJa], [eu, nosJa]] as const, virou = festa ? (gol.quem === 'nos' ? eu : el) : null, linhas = suspense ? p.linhas.slice(0, p.linhas.indexOf(gol)) : p.linhas, acabou = p.fim && !suspense;
  return (
    <div className="partida">
      {abertura && <button className="abertura" onClick={() => setAbertura(false)} aria-label="Começar o jogo">{lados.map(([k], i) => <span key={k.id} style={{ background: k.c1, borderColor: k.c2 }} className={i ? 'dir' : 'esq'}><Escudo id={k.id} tam={104} /><b>{k.nome}</b></span>)}<i>x</i><em>{nomeDoJogo(c)}</em></button>}
      <header><div className="placar-tv"><Escudo id={lados[0][0].id} tam={34} /><b>{lados[0][0].sigla}</b><strong key={`a${lados[0][1]}`} className={virou === lados[0][0] ? 'vira' : ''}>{lados[0][1]}</strong><i>{acabou ? 'Fim' : `${p.min}'`}</i><strong key={`b${lados[1][1]}`} className={virou === lados[1][0] ? 'vira' : ''}>{lados[1][1]}</strong><b>{lados[1][0].sigla}</b><Escudo id={lados[1][0].id} tam={34} /></div><Momento v={p.momento} /></header>
      <div className="campo"><Campinho p={p} sit={sit} c1={eu.c1} r1={eu.c2} c2={c2} r2={r2} pele={c.pele} cabelo={CORES_CABELO[c.aparencia.cor]![1]} rapido={rapido} calmo={calmo} />
        {virou && <GolNaTv lados={lados} de={virou} nosso={virou === eu} quem={fez(gol!)} />}{aberta !== null && <div className="sua-vez" role="status">É com você!</div>}
        {!acabou && <div className="velocidade" role="group" aria-label="Velocidade do jogo">{[false, true].map((r) => <button key={String(r)} aria-pressed={rapido === r} onClick={() => C.velocidade(r)}>{r ? '2x' : '1x'}</button>)}</div>}</div>
      <ol className="narracao" aria-live="polite">{linhas.slice(-14).reverse().map((l, i) => (
        <li key={linhas.length - i} className={`${l.quem} ${l.gol ? 'gol-linha' : ''}`}><i>{l.min}'</i>{textoLinha(l.tipo, l.texto, { ...v, ...(l.gol ? (l.quem === 'eles' ? { rival: fez(l) } : { colega: fez(l) }) : {}), time: l.quem === 'nos' ? eu.nome : el.nome, nome: fez(l) })}</li>))}</ol>
      <Aviso />
      <footer className={solto ? '' : 'surdo'}>
        {p.ausente ? <p className="no-banco">{p.ausente === 'lesao' ? 'Você está machucado.' : 'Você está afastado.'} O time joga sem você.</p> : p.min < p.entra ? <p className="no-banco">No banco. Você entra aos {p.entra} minutos.</p> : <Folego v={p.energia} fim={energiaNoFim(p)} ritmo={p.postura === 'poupar' ? 1 : p.postura === 'normal' ? 2 : 3} cada={minutosPorLance(p)} />}
        {acabou ? <Contagem /> : p.ausente ? <button className="secundario" onClick={C.irAoResultado}>Pular para o resultado</button> : emDisputa ? <p className="no-banco">Cinco cobranças para cada lado. A terceira é sua.</p> : <>
          <div className="grupo tres" role="group" aria-label="Posição em campo">{POSICOES.map(([q, n, d]) => <button key={q} aria-pressed={p.posicao === q} onClick={() => C.posicao(q)}><b>{n}</b><small>{d}</small></button>)}</div>
          <div className="grupo tres" role="group" aria-label="Esforço">{POSTURAS.map(([q, n, d]) => <button key={q} aria-pressed={p.postura === q} onClick={() => C.postura(q)}><b>{n}</b><small>{d}</small></button>)}</div>
          {p.capitao && <button className="secundario grito" disabled={p.gritou || aberta !== null || p.min < p.entra} onClick={C.levantar}><b>{p.gritou ? 'Time animado' : 'Animar o time'}</b><small>{p.gritou ? 'Você já usou neste jogo' : 'Mais chance de gol, uma vez por jogo'}</small></button>}</>}
      </footer>
    </div>
  );
}

/** Por que a nota foi essa, em uma frase. */
function motivo(r: K.PosJogo): string {
  const e = r.eu, erros = e.passes - e.passesCertos + e.dribles - e.driblesCertos + e.chutes - e.gols - e.quase;
  if (r.partes.some((x) => x.item === 'limpo')) return 'Nenhum erro no jogo inteiro.';
  if (e.feitos && r.nos <= r.eles) return `Você perdeu ${e.feitos === 1 ? 'um gol feito' : `${e.feitos} gols feitos`}, e o time sentiu.`;
  if (erros >= 2 && e.gols + e.assist > 0) return `Você decidiu, mas ${erros} erros seguraram a nota.`;
  if (erros >= 2) return `Foram ${erros} erros. Dá para caprichar mais.`;
  return e.gols + e.assist > 0 ? 'Decisivo e com poucos erros.' : 'Faltou participar de um gol.';
}
export function PosJogo() {
  const c = useMinha()!, r = c.posJogo!, [passo, setPasso] = useState(0);
  const passos = ['resultado', ...(r.extrato ? ['dinheiro'] : []), 'depois', ...(r.marco ? ['marco'] : [])], q = passos[passo];
  return <div className="folha pos-jogo" key={passo}>{q === 'resultado' ? <Resultado c={c} r={r} /> : q === 'dinheiro' ? <Extrato r={r} /> : q === 'depois' ? <Depois c={c} r={r} /> : <Marco c={c} marco={r.marco!} />}
    <div className="fim-folha preso"><button className="principal" onClick={() => (passo < passos.length - 1 ? setPasso(passo + 1) : C.seguir())}>Continuar</button></div></div>;
}
function Resultado({ c, r }: { c: K.Carreira; r: K.PosJogo }) {
  const e = r.eu, topo = classificar(c.clubes, K.meuClube(c).div).map((x) => x.id), alto = (o: { a: string; b: string }) => Math.min(topo.indexOf(o.a), topo.indexOf(o.b));
  // Dos outros nove jogos, os quatro que mais mexem no topo da tabela.
  const outros = (r.comp === 'copa' || r.comp === 'liberta' || r.comp === 'champions' || r.comp === 'torneio' ? r.outros : [...r.outros].sort((a, b) => alto(a) - alto(b))).slice(0, 4), taca = !!r.passou && ((r.comp === 'copa' && r.fase === FASES.length - 1) || (r.comp === 'liberta' && r.fase === FASES_LIB.length - 1) || (r.comp === 'champions' && r.fase === FASES_CH.length - 1) || (r.comp === 'mundial' && r.fase === 1));
  const naFase = r.comp === 'champions' ? (r.fase ?? 0) < LIGA_CH : r.comp === 'liberta' && (r.fase ?? 0) < GRUPOS, copa = PAISES[K.meuPais(c)].copa;
  return (
    <>
      <div className="cartela pos">
        <h1>{r.comp === 'torneio' && r.passou !== undefined ? tituloTorneio(r) : taca ? (r.comp === 'copa' ? (copa.startsWith('Taça') ? 'Campeões da Taça!' : 'Campeões da Copa!') : r.comp === 'champions' ? 'Campeões da Europa!' : r.comp === 'liberta' ? 'Campeões da América!' : 'Campeões do mundo!') : r.campeao ? 'Campeões!' : naFase && r.passou !== undefined ? (r.passou ? 'Passaram de fase!' : r.comp === 'champions' ? 'Fora da Champions' : 'Fora no grupo') : r.passou !== undefined && r.comp === 'playoff' ? (r.passou ? 'Vocês subiram!' : 'Não deu o acesso') : r.passou !== undefined ? (r.passou ? 'Classificados!' : 'Eliminados') : r.nos > r.eles ? 'Vitória!' : r.nos < r.eles ? 'Derrota' : 'Empate'}</h1>
        {r.campeao && <button className="secundario rever" onClick={C.festejar}>Rever a festa</button>}
        <div className="placar-final"><Escudo id={r.time ?? c.clube} tam={62} /><strong>{r.nos}</strong><i>x</i><strong>{r.eles}</strong><Escudo id={r.rival} tam={62} /></div>
        {r.pen && <p className="detalhe">Nos pênaltis: {r.pen[0]} x {r.pen[1]}</p>}{r.ida && <p className="detalhe">Na soma: {r.ida[0] + r.nos} x {r.ida[1] + r.eles}{r.ida[0] + r.nos === r.ida[1] + r.eles && ', decidido pela campanha'}</p>}
{r.ausente ? <p>{r.ausente === 'lesao' ? 'Você estava machucado e não jogou.' : 'Você estava afastado e não jogou.'} O salário veio pela metade.</p> : <>
        <div className="nota"><strong><Conta ate={r.nota} espera={500} mostra={(n) => NOTA(Math.round(n * 10) / 10)} /></strong><span>{r.craque === 'eu' ? 'Craque da partida' : r.nota >= 8.5 ? 'Grande atuação' : r.nota >= 7 ? 'Boa partida' : r.nota >= 5.5 ? 'Partida regular' : 'Dia ruim'}</span></div>
        <p>{motivo(r)}{r.reserva && ' E você saiu do banco.'}</p>
        <ul className="numeros">{([[e.gols, e.gols === 1 ? 'gol' : 'gols'], [e.assist, 'assist.'], [`${e.passesCertos}/${e.passes}`, 'passes'], [`${e.driblesCertos}/${e.dribles}`, 'dribles']] as const).map(([v, n]) => <li key={n}><b>{v}</b>{n}</li>)}</ul></>}
      </div>
      {r.comp === 'torneio' ? <p className="na-tabela">{depoisDoTorneio(c, r)}</p> : r.comp === 'champions' ? <p className="na-tabela">{taca ? 'No fim do ano tem Mundial.' : r.passou === undefined ? <>Você está em <b>{tabelaCh(c.champions).findIndex((x) => x.id === c.clube) + 1}º</b> na Champions. Passam {PASSAM_CH}</> : r.passou ? <>Próxima parada: <b>{FASES_CH[(r.fase ?? 0) + 1]!.toLowerCase()}</b></> : 'Champions encerrada para vocês neste ano.'}</p> : r.comp === 'liberta' || r.comp === 'mundial' ? <p className="na-tabela">{taca ? (r.comp === 'mundial' ? 'Não existe degrau acima deste.' : 'Em dezembro tem Mundial.') : r.passou === undefined ? <>Você está em <b>{tabelaGrupo(c.liberta, grupoDe(c.liberta, c.clube) ?? []).findIndex((x) => x.id === c.clube) + 1}º</b> no grupo</> : !r.passou ? (r.comp === 'mundial' ? 'O Mundial acaba aqui.' : 'Libertadores encerrada para vocês neste ano.') : <>Próxima parada: <b>{r.comp === 'mundial' ? 'final' : FASES_LIB[(r.fase ?? 0) + 1]!.toLowerCase()}</b></>}</p> : r.comp === 'copa' ? <p className="na-tabela">{taca ? 'A taça é de vocês.' : r.passou ? <>Próxima parada: <b>{FASES[(r.fase ?? 0) + 1]!.toLowerCase()}</b></> : `${copa} encerrada para vocês neste ano.`}</p> : r.comp === 'playoff' ? <p className="na-tabela">{r.passou === undefined ? 'A volta decide quem sobe para a Série A.' : r.passou ? 'Série A no ano que vem!' : 'Mais um ano de Série B pela frente.'}</p> : <p className="na-tabela">Você está em <b>{posicaoNaTabela(c, c.clube)}º</b> na {SERIE(c, K.meuClube(c).div)}</p>}
      <ul className="outros">{outros.map((o) => <li key={o.a}><Escudo id={o.a} tam={18} />{clubeBase(o.a).sigla} <b>{o.ga} x {o.gb}</b> {clubeBase(o.b).sigla}<Escudo id={o.b} tam={18} /></li>)}</ul>
    </>
  );
}
const GANHO: Record<K.TipoGanho, string> = { salario: 'Salário', gols: 'Gols', assist: 'Assistências', bicho: 'Bicho da vitória', patrocinio: 'Patrocínio', meta: 'Meta do patrocínio', contas: 'Contas e equipe', aluguel: 'Aluguéis e negócios', titulo: 'Prêmio da colocação', artilheiro: 'Prêmio de artilheiro', melhor: 'Prêmio de melhor jogador', metas: 'Metas da diretoria', mundo: 'Melhores do mundo' };
/** De onde veio cada real, uma linha por vez. */
function Extrato({ r }: { r: K.PosJogo }) {
  const l = r.extrato!, total = l.reduce((s, x) => s + x.valor, 0), fim = 400 + l.length * 260;
  // Os que subiram primeiro, depois os que mais encheram.
  const ev = [...(r.evoluiu ?? [])].sort((a, b) => b.subiu - a.subiu || b.para - b.de - (a.para - a.de)).slice(0, 3);
  return (
    <>
      <h1>Seu dinheiro</h1>
      <div className="cartela pos"><ul className="extrato-jogo">{l.map((x, i) => (
        <li key={x.tipo} className={x.valor < 0 ? 'sai' : x.valor ? '' : 'zero'} style={{ animationDelay: `${300 + i * 260}ms` }}><span>{GANHO[x.tipo]}{x.cada !== undefined && <small>{x.n} x {dinheiro(x.cada)}</small>}{x.tipo === 'salario' && r.reserva && <small>metade, por sair do banco</small>}</span><b>{x.valor < 0 ? `- ${dinheiro(-x.valor)}` : dinheiro(x.valor)}</b></li>))}</ul>
        <p className="ganhos"><span>Neste jogo</span><b><Conta ate={total} espera={fim} mostra={(n) => (n < 0 ? `- ${dinheiro(-n)}` : dinheiro(n))} /></b></p>
        <p className="na-conta">Na conta: <b>{dinheiro(r.saldo!)}</b></p>
        {r.atrasou && <p className="menos-texto">O dinheiro não cobriu as contas: a casa não ajudou no descanso e a equipe particular foi embora.</p>}
        {!!r.rende && <p>Suas aplicações {r.rende > 0 ? 'renderam' : 'perderam'} <b>{dinheiro(Math.abs(r.rende))}</b>.</p>}
        {!!r.acabou?.length && <p>Acabou o efeito: <b>{r.acabou.map((id) => itemDe(id)!.nome).join(' e ')}</b>.</p>}
        {r.foi && <p className="menos-texto">{r.foi} terminou com você: faltou tempo para os dois.</p>}
        {r.patrocinio && !r.patrocinio.ok && <p>{MARCAS[r.patrocinio.marca]}: a meta não veio, contrato encerrado.</p>}
      </div>
      {ev.length > 0 && <p className="treinou">Melhorou em campo: {ev.map((x, i) => <span key={x.k}>{i ? (i === ev.length - 1 ? ' e ' : ', ') : ''}<b className={x.subiu ? 'subiu' : ''}>{NOME_ATRIBUTO[x.k]}{x.subiu ? ` +${x.subiu}` : ''}</b></span>)}</p>}
    </>
  );
}
function Depois({ c, r }: { c: K.Carreira; r: K.PosJogo }) {
  return (
    <>
      <h1>Depois do apito</h1>
      <div className="cartela pos"><div className="evolucao">
        {r.time ? <><Cresce rotulo="Fama" de={Math.round(c.fama) - (r.fama ?? 0)} para={Math.round(c.fama)} /><p>Pela seleção, quem cresce é o seu nome. No clube, nada muda.</p></> : <>
        <Cresce rotulo="Técnico" de={c.moral - r.moral} para={c.moral} />
        <Cresce rotulo="Elenco" de={c.elenco - r.elenco} para={c.elenco} ordem={1} />
        <Cresce rotulo="Torcida" de={c.torcida - r.torcida} para={c.torcida} ordem={2} /></>}</div></div>
      {r.pontos > 0 && <div className="ganhou-ponto"><b>Você evoluiu!</b>{r.pontos === 1 ? '1 ponto livre' : `${r.pontos} pontos livres`} para usar em Evoluir.</div>}
      <NovasConquistas ids={r.conquistas} />
    </>
  );
}
const MARCOS: Record<K.Marco, [string, string]> = {
  titular: ['Você é titular!', 'O técnico se convenceu. O lugar no time agora é seu.'],
  dez: ['A camisa 10 é sua!', 'Você passou a bater as faltas e os pênaltis do time.'],
  capitao: ['Capitão!', 'Nos passes, toque em um companheiro para ele correr. Uma vez por jogo, anime o time.'],
  perdeuFaixa: ['Você perdeu a faixa', 'O elenco se afastou. Sirva os companheiros e recupere a amizade deles.'],
};
function Marco({ c, marco }: { c: K.Carreira; marco: K.Marco }) {
  const q = marco === 'dez' ? K.PARA_DEZ : marco === 'capitao' ? K.PARA_FAIXA : null;
  return (
    <div className="marco"><Camisa clube={c.clube} nome={c.nome} numero={c.dez ? 10 : C.NUMERO_NOVATO} capitao={c.capitao} /><h1>{MARCOS[marco][0]}</h1><p>{MARCOS[marco][1]}</p>
      {q && <div className="porque"><b>Por que agora</b><Falta nome={`${q.jogos} jogos no clube`} v={1} meta={1} feito /><Falta nome="O técnico confia em você" v={1} meta={1} feito /><Falta nome="O elenco fechou com você" v={1} meta={1} feito /></div>}</div>
  );
}

export function FimTemporada() {
  const c = useMinha()!, f = c.fimTemporada!, h = c.historico[c.historico.length - 1]!, pais = paisDe(h.clube);
  return (
    <div className="folha"><div className="cartela pos">
      <Escudo id={h.clube} tam={84} />
      <h1>{f.titulo ? (f.div === 'A' && pais !== 'BR' ? `Campeão ${PAISES[pais].gentilico}!` : `Campeão da ${divisao(pais, f.div)}!`) : f.subiu ? f.playoff ? 'Subiu nos playoffs!' : 'Subiu de divisão!' : f.caiu ? 'Rebaixado' : `${f.pos}º lugar na ${divisao(pais, f.div)}`}</h1>
      <p>{f.titulo ? (f.subiu ? 'Taça no armário e vaga na divisão de cima.' : 'O país inteiro sabe o seu nome.') : f.subiu ? 'A cidade não dormiu.' : f.caiu ? 'Ano para esquecer. Dá para recomeçar ou sair.' : 'Temporada encerrada.'}</p>
      <dl><div><dt>Seus gols</dt><dd>{h.gols}</dd></div><div><dt>Assistências</dt><dd>{h.assist}</dd></div><div><dt>Nota média</dt><dd>{NOTA(h.media)}</dd></div></dl>
      {!!f.premios?.length && <ul className="paga">{f.premios.map((x) => <li key={x.tipo}>{NOME_PREMIO[x.tipo]}<b>{dinheiro(x.valor)}</b></li>)}</ul>}
      {f.artilheiro && f.melhor && <p>{f.artilheiro.eu ? <b>Você foi o artilheiro, com {f.artilheiro.v} gols!</b> : <>Artilheiro: {nomeJogador(f.artilheiro.craque)}, {f.artilheiro.v} gols.</>} {f.melhor.eu ? <b>E o melhor jogador do campeonato, com média {NOTA2(f.melhor.v)}!</b> : <>Melhor jogador: {nomeJogador(f.melhor.craque)}, média {NOTA2(f.melhor.v)}.</>}</p>}
      {f.copa && <p><b>E a {PAISES[pais].copa} também é de vocês!</b></p>}
      {f.champions && <p><b>{f.mundial ? 'Campeões da Europa e do mundo no mesmo ano!' : 'Campeões da Champions!'}</b></p>}
      {f.liberta && <p><b>{f.mundial ? 'Campeões da América e do mundo no mesmo ano!' : 'Campeões da Libertadores!'}</b></p>}
      {f.torneio && <p><b>{f.torneio === 'clubes' ? 'Campeões da Copa do Mundo de Clubes!' : `Você ganhou a ${NOME_T[f.torneio]} com o Brasil!`}</b></p>}
      {f.vaga && <p>O clube está na próxima {pais === 'BR' ? 'Libertadores' : 'Champions'}.</p>}
      {f.playoff && !f.subiu && <p>O acesso escapou nos playoffs.</p>}
      {!!f.salto && <p className="salto"><b>Temporada grande: +{f.salto} em todos os atributos.</b> Seu overall agora é {K.media(c.ficha)}.</p>}
      {!!f.metas?.length && <MetasFechadas l={f.metas} premio={f.premioMetas ?? 0} clube={h.clube} />}
      {f.mundo && <Podio c={c} {...f.mundo} />}
      {f.declinio && <p>Com {c.idade} anos, as pernas já pesam: velocidade, força e drible caíram um pouco.</p>}
    </div><div className="fim-folha"><button className="principal" onClick={C.seguir}>{c.aposentado ? 'Pendurar as chuteiras' : 'Abrir janela'}</button></div></div>
  );
}

export function Aposentado() {
  const c = useMinha()!, t = K.totais(c);
  return (
    <div className="folha"><div className="cartela pos"><h1>{c.nome} se aposenta</h1>
      <p>Aos {c.idade} anos, com {t.jogos} jogos nas costas.</p>
      <dl><div><dt>Gols</dt><dd>{t.gols}</dd></div><div><dt>Assistências</dt><dd>{t.assist}</dd></div><div><dt>Títulos</dt><dd>{t.titulos}</dd></div></dl></div>
      <Historico h={c.historico} />
      <div className="fim-folha"><button className="principal" onClick={C.abrirCriacao}>Começar outra carreira</button><button className="texto" onClick={L.irParaMenu}>Menu</button></div></div>
  );
}
