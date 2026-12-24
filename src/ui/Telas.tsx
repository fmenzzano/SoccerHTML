import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { PELES } from '../scene/palco';
import { APELIDOS, artigo, clubeBase } from '../data/clubes';
import { CHUTEIRAS, NOME_FAIXA, type Faixa } from '../data/chuteiras';
import { DICA_ATRIBUTO, NOME_ATRIBUTO, NOME_ITEM, NOME_ESTILO, NOME_PESO, dinheiro, textoLinha, textoNoticia } from '../data/textos';
import * as K from '../core/carreira';
import { RODADAS, caiEm, classificar, pontos, sobeEm } from '../core/liga';
import { situacaoDaChance, type Partida as TPartida, type Posicao, type Postura } from '../core/partida';
import type { Situacao } from '../core/tipos';
import { Escudo } from './Escudo';
import { Icone } from './Icone';
import { Situacoes } from './Situacoes';
import { Bola, Camisa } from './Camisa';
import * as V from '../core/vida';
import { CONQUISTAS } from '../core/conquistas';
import { MARCAS } from '../data/vida';
import { Bens, Estrelas, NovasConquistas, Patrocinio, Semana, Trofeus } from './Atleta';
import * as C from './carreira';
import * as P from './pratica';
import * as L from './loja';

const useMinha = () => L.useLoja((s) => s.salvo.carreira);
const NOTA = (n: number) => n.toLocaleString('pt-BR', { minimumFractionDigits: 1 });
const SINAL = (n: number) => (n > 0 ? `+${n}` : `${n}`);
const SERIE = (d: string) => `Série ${d}`;

export function Barra({ v, rotulo, baixo = 35 }: { v: number; rotulo: string; baixo?: number }) {
  return <div className="barra" role="meter" aria-label={rotulo} aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100}><span>{rotulo}</span><i><b className={v < baixo ? 'baixo' : ''} style={{ width: `${v}%` }} /></i><em>{Math.round(v)}%</em></div>;
}

// ---------- Criação ----------

export function Criar() {
  const { rascunho: r, seed } = C.useCarreira();
  const [escolher, setEscolher] = useState(false);
  const ok = C.nomeLimpo(r.nome).length >= 2;
  if (escolher) return (
    <div className="folha">
      <h1>Escolha o clube</h1>
      <p>Só time pequeno da Série B abre a porta sem teste.</p>
      <div className="lista">
        {K.clubesIniciais(seed).map((c) => { const b = clubeBase(c.id); return (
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
      <fieldset><legend>Tom de pele</legend>
        <div className="tons">{PELES.map((c, i) => <button type="button" key={c} aria-pressed={r.pele === i} aria-label={`Tom ${i + 1}`} style={{ background: c }} onClick={() => C.editar({ pele: i })} />)}</div>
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
        <p>{b.cidade}, {SERIE(K.meuClube(c).div)}</p>
        {t.length > 0 && <p>No teste você acertou <b>{n} de {C.TESTES}</b>. {n >= 3 ? 'O olheiro anotou seu nome.' : n >= 1 ? 'O clube viu potencial.' : 'Faltava gente no elenco. Deu sorte.'}</p>}
        <dl><div><dt>Salário por jogo</dt><dd>{dinheiro(c.salario)}</dd></div><div><dt>Por gol</dt><dd>{dinheiro(c.salario * 0.5)}</dd></div><div><dt>Por assistência</dt><dd>{dinheiro(c.salario * 0.3)}</dd></div></dl>
      </div>
      <div className="fim-folha"><button className="principal" onClick={() => C.abrir()}>Assinar contrato</button></div>
    </div>
  );
}

// ---------- Casa ----------

const ABAS: [C.Aba, string, string][] = [['inicio', 'Início', 'casa'], ['evoluir', 'Evoluir', 'subir'], ['tabela', 'Tabela', 'tabela'], ['loja', 'Loja', 'loja'], ['contrato', 'Carreira', 'taca'], ['situacoes', 'Lances', 'apito']];
export function Casa() {
  const c = useMinha()!, aba = C.useCarreira((s) => s.aba);
  const b = clubeBase(c.clube);
  return (
    <div className="casa">
      <header className="cabeca">
        <Escudo id={c.clube} tam={40} />
        <div><h1>{c.nome}<Estrelas /></h1><p>{b.nome}, {c.idade} anos</p></div>
        <strong className="caixa">{dinheiro(c.dinheiro)}</strong>
        <button className="redondo" onClick={L.irParaMenu} aria-label="Menu"><Icone nome="ajuste" /></button>
      </header>
      <main key={aba} className={aba === 'inicio' ? 'com-bola' : ''}>{aba === 'inicio' ? <Inicio /> : aba === 'proximo' ? <Proximo /> : aba === 'evoluir' ? <Evoluir /> : aba === 'tabela' ? <Tabela /> : aba === 'semana' ? <Semana /> : aba === 'trofeus' ? <Trofeus /> : aba === 'loja' ? <Loja /> : aba === 'situacoes' ? <Situacoes /> : <Vida />}</main>
      {aba === 'inicio' && <div className="gramado"><button onClick={() => C.irAba('proximo')}><span>Próximo jogo</span><Bola /></button></div>}
      <nav>{ABAS.map(([k, n, i]) => (
        <button key={k} aria-current={aba === k ? 'page' : undefined} onClick={() => (k === 'situacoes' ? P.abrirSituacoes('casa') : C.irAba(k))}><Icone nome={i} />{n}
          {((k === 'evoluir' && K.ATRIBUTOS.some((a) => c.pontos >= K.custoPonto(c.ficha[a]) && c.ficha[a] < 95)) || (k === 'contrato' && (c.propostas.length > 0 || (!!c.patrocinio && !c.patrocinio.ativo)))) && <u aria-label="novidade" />}
        </button>))}</nav>
    </div>
  );
}

function Inicio() {
  const c = useMinha()!, t = c.temporada, eu = K.meuClube(c), livres = V.livres(c);
  const n = textoNoticia(c.noticia, c.nome, clubeBase(c.clube).nome, c.noticia.a ? clubeBase(c.noticia.a).nome : '');
  return (
    <>
      <section className="heroi">
        <Camisa clube={c.clube} nome={c.nome} numero={c.dez ? 10 : C.NUMERO_NOVATO} capitao={c.capitao} />
        <div><h2>{c.capitao ? 'Capitão e camisa 10' : c.dez ? 'Camisa 10 do time' : 'Buscando a camisa 10'}</h2>
          <Barra v={c.energia} rotulo="Energia" /><Barra v={c.moral} rotulo="Técnico" /><Barra v={c.elenco} rotulo="Elenco" /><Barra v={c.torcida} rotulo="Torcida" /></div>
      </section>
      <button className="botao-semana" onClick={() => C.irAba('semana')}><Icone nome="agenda" /><span><b>Sua semana</b>{livres === 0 ? 'Tudo feito' : livres === 1 ? '1 espaço livre' : `${livres} espaços livres`}</span><i className="espacos" aria-hidden="true">{Array.from({ length: V.VIDA.espacos }, (_, i) => <i key={i} className={i < V.VIDA.espacos - livres ? 'usado' : ''} />)}</i></button>
      <p className="resumo"><span><b>{K.media(c.ficha)}</b>nível</span><span><b>{t.gols}</b>{t.gols === 1 ? 'gol' : 'gols'}</span><span><b>{t.assist}</b>assist.</span><span><b>{posicaoNaTabela(c, c.clube)}º</b>{SERIE(eu.div)}</span></p>
      {c.propostas.length > 0 && <button className="alerta" onClick={() => C.irAba('contrato')}><b>{c.propostas.length === 1 ? 'Chegou proposta' : `${c.propostas.length} propostas`}</b>Ver quem quer você</button>}
      {c.propostas.length === 0 && <article className="jornal"><h2>{n.titulo}</h2><p>{n.texto}</p></article>}
    </>
  );
}

const posicaoNaTabela = (c: K.Carreira, id: string) => classificar(c.clubes, K.meuClube(c).div).findIndex((x) => x.id === id) + 1;
const NIVEL_JOGO = ['Muito fácil', 'Fácil', 'Parelho', 'Difícil', 'Muito difícil'];
function Proximo() {
  const c = useMinha()!, j = K.proximoJogo(c), eu = K.meuClube(c), e = V.energiaNoJogo(c, j.mandante), banco = V.banco(c, j.mandante), tira = V.viagem(c, j.mandante);
  const extra = [...(V.livres(c) && c.energia < 100 ? ['descanso'] : []), ...(tira ? ['viagem'] : [])];
  const ids = j.mandante ? [c.clube, j.rival.id] : [j.rival.id, c.clube];
  const d = j.rival.forca - eu.forca, n = d < -8 ? 0 : d < -3 ? 1 : d <= 3 ? 2 : d <= 8 ? 3 : 4;
  const linhas: [string, (x: typeof eu) => number][] = [['Posição', (x) => posicaoNaTabela(c, x.id)], ['Pontos', pontos], ['Vitórias', (x) => x.v], ['Gols feitos', (x) => x.gp], ['Gols sofridos', (x) => x.gc], ['Força do time', (x) => x.forca]];
  const [a, b] = ids.map((id) => c.clubes.find((x) => x.id === id)!) as [typeof eu, typeof eu];
  return (
    <section className="proximo">
      <p>{SERIE(eu.div)}, rodada {c.rodada + 1} de {RODADAS}{(j.classico || NOME_PESO[j.peso]) && <b>{j.classico ? 'Clássico da cidade' : NOME_PESO[j.peso]}</b>}</p>
      {banco && <p className="previsao banco">{banco === 'cansaco' ? 'Cansado: você começa no banco e recebe meio salário.' : 'O técnico não confia em você: começa no banco e recebe meio salário. Converse com ele na semana.'}</p>}
      <div className="duelo">{ids.map((id) => <div key={id}><Escudo id={id} tam={78} /><b>{clubeBase(id).nome}</b><small>{id === ids[0] ? 'Em casa' : 'Visitante'}</small></div>)}</div>
      <table className="comparar"><tbody>{linhas.map(([nome, f]) => <tr key={nome}><td>{f(a)}{nome === 'Posição' && 'º'}</td><th scope="row">{nome}</th><td>{f(b)}{nome === 'Posição' && 'º'}</td></tr>)}</tbody></table>
      <div className="dificuldade"><span>Dificuldade</span><i aria-hidden="true">{NIVEL_JOGO.map((x, i) => <u key={x} className={i <= n ? 'on' : ''} />)}</i><b>{NIVEL_JOGO[n]}</b></div>
      <Barra v={e} baixo={V.VIDA.bancoEnergia} rotulo={`Sua energia no jogo${extra.length ? `, com ${extra.join(' e ')}` : ''}`} />
      <button className="principal preso" onClick={C.jogar}>Jogar</button>
    </section>
  );
}

function Evoluir() {
  const c = useMinha()!, e = K.emCampo(c, 100);
  return (
    <>
      <div className="saldo"><b>{c.pontos}</b> {c.pontos === 1 ? 'ponto' : 'pontos'} para gastar<span>Média {K.media(c.ficha)}</span></div>
      <div className="barra"><span>Experiência: {c.xp} de {K.XP_PONTO} para o próximo ponto. Nota alta e treino enchem mais.</span><i><b style={{ width: `${(c.xp / K.XP_PONTO) * 100}%` }} /></i></div>
      <button className="secundario" disabled={!V.pode(c, 'treino')} onClick={C.treinar}>{c.semana.feitas.includes('treino') ? 'Treino desta semana feito' : !V.livres(c) ? 'Semana cheia: treine depois do jogo' : !V.pode(c, 'treino') ? 'Cansado demais para treinar' : 'Treinar uma falta (usa 1 espaço da semana)'}</button>
      <ul className="atributos">{K.ATRIBUTOS.map((k) => {
        const custo = K.custoPonto(c.ficha[k]), bonus = e[k] - c.ficha[k], cheio = c.ficha[k] >= 95;
        return (
          <li key={k}><div><b>{NOME_ATRIBUTO[k]}</b><small>{DICA_ATRIBUTO[k]}</small><i><s style={{ width: `${c.ficha[k]}%` }} /></i></div>
            <strong>{c.ficha[k]}{bonus !== 0 && <small className={bonus > 0 ? 'mais' : 'menos'}>{bonus > 0 ? '+' : ''}{bonus}</small>}</strong>
            <button disabled={cheio || c.pontos < custo} onClick={() => C.evoluir(k)} aria-label={`Subir ${NOME_ATRIBUTO[k]}, custa ${custo}`}>{cheio ? 'Máx.' : `+1`}{!cheio && <small>{custo} {custo === 1 ? 'pt' : 'pts'}</small>}</button></li>
        );
      })}</ul>
    </>
  );
}

function Tabela() {
  const c = useMinha()!;
  const minhaDiv = K.meuClube(c).div;
  const [div, setDiv] = useState(minhaDiv);
  const t = classificar(c.clubes, div);
  const art = [...c.clubes.filter((x) => x.div === div).map((x) => ({ n: APELIDOS[x.craque]!, id: x.id, g: x.gols, eu: false })), ...(div === minhaDiv ? [{ n: c.nome, id: c.clube, g: c.temporada.gols, eu: true }] : [])].sort((a, b) => b.g - a.g || Number(b.eu) - Number(a.eu)).slice(0, 5);
  return (
    <>
      <div className="grupo tres">{(['A', 'B', 'C'] as const).map((d) => <button key={d} aria-pressed={d === div} onClick={() => setDiv(d)}><b>{SERIE(d)}</b></button>)}</div>
      <table><thead><tr><th>Clube</th><th>P</th><th>J</th><th>V</th><th>SG</th></tr></thead>
        <tbody>{t.map((x, i) => (
          <tr key={x.id} className={`${x.id === c.clube ? 'eu' : ''} ${sobeEm(div, i + 1) ? 'sobe' : ''} ${caiEm(div, i + 1, t.length) ? 'cai' : ''}`}>
            <td><i>{i + 1}</i><Escudo id={x.id} tam={20} />{clubeBase(x.id).nome}</td><td>{pontos(x)}</td><td>{x.j}</td><td>{x.v}</td><td>{x.gp - x.gc}</td></tr>))}</tbody></table>
      <p className="legenda">{div !== 'A' && <span className="sobe">Sobe</span>}{div !== 'C' && <span className="cai">Cai</span>}</p>
      <h2>Artilharia</h2>
      <ol className="artilharia">{art.map((a) => <li key={a.id + String(a.eu)} className={a.eu ? 'eu' : ''}><Escudo id={a.id} tam={20} />{a.n}<b>{a.g}</b></li>)}</ol>
    </>
  );
}

const SECOES = [['chuteiras', 'Chuteiras'], ['casa', 'Moradia'], ['carro', 'Carro']] as const;
function Loja() {
  const [s, setS] = useState<(typeof SECOES)[number][0]>('chuteiras');
  return <><div className="grupo tres">{SECOES.map(([k, n]) => <button key={k} aria-pressed={s === k} onClick={() => setS(k)}><b>{n}</b></button>)}</div>{s === 'chuteiras' ? <Chuteiras /> : <Bens tipo={s} />}</>;
}
function Chuteiras() {
  const c = useMinha()!;
  return <>{(['troca', 'neutra', 'elite', 'lenda'] as Faixa[]).map((f) => <section key={f}><h2 className="faixa-loja">{NOME_FAIXA[f][0]}<small>{NOME_FAIXA[f][1]}</small></h2><ul className="chuteiras">{CHUTEIRAS.filter((q) => q.faixa === f).map((q) => {
    const tem = c.chuteiras.includes(q.id), usa = c.calcada === q.id;
    return (
      <li key={q.id} className={usa ? 'usa' : ''}><span className="foto" style={{ color: q.cor }}><Icone nome="chuteiraCheia" /></span>
        <div><b>{q.nome}</b><small>{q.frase}</small><p>{Object.entries(q.bonus).map(([k, v]) => <em key={k} className={v > 0 ? 'mais' : 'menos'}>{NOME_ATRIBUTO[k as K.Atributo]} {v > 0 ? '+' : ''}{v}</em>)}</p></div>
        <button disabled={usa || (!tem && c.dinheiro < q.preco)} onClick={() => C.comprar(q.id)}>{usa ? 'No pé' : tem ? 'Calçar' : dinheiro(q.preco)}</button></li>
    );
  })}</ul></section>)}</>;
}

/** O que falta para a 10 e para a faixa. */
function Status() {
  const c = useMinha()!, q = c.dez ? K.PARA_FAIXA : K.PARA_DEZ;
  const itens: [string, number, number][] = [['Jogos no clube', c.jogosClube, q.jogos], ['Elenco', Math.round(c.elenco), q.elenco], ['Técnico', Math.round(c.moral), q.moral]];
  return (
    <section><h2>{c.capitao ? 'Capitão do time' : c.dez ? 'Para virar capitão' : 'Para vestir a 10'}</h2>
      {c.capitao ? <p>Nos passes, toque em um companheiro para ele arrancar. Uma vez por jogo, levante o time. A faixa cai se o elenco ficar abaixo de 60.</p>
        : <dl>{itens.map(([n, v, m]) => <div key={n}><dt>{n}</dt><dd className={v >= m ? 'feito' : ''}>{v} de {m}</dd></div>)}</dl>}
    </section>
  );
}

function Vida() {
  const c = useMinha()!, t = K.totais(c), eu = K.meuClube(c), s = c.temporada;
  const [conf, setConf] = useState<number | 'sair' | null>(null);
  const falta = c.proxAumento - c.rodada;
  return (
    <>
      {c.propostas.length > 0 && <section><h2>Propostas</h2><div className="lista">{c.propostas.map((p, i) => {
        const b = clubeBase(p.clube), k = c.clubes.find((x) => x.id === p.clube)!;
        return (
          <div key={p.clube} className="proposta"><Escudo id={p.clube} tam={38} /><span><b>{b.nome}</b>{SERIE(k.div)}, força {k.forca}<br />{dinheiro(p.salario)} por jogo</span>
            <button onClick={() => (conf === i ? C.aceitar(i) : setConf(i))}>{conf === i ? 'Confirmar' : 'Aceitar'}</button></div>);
      })}</div></section>}
      <Patrocinio />
      <button className="botao-semana" onClick={() => C.irAba('trofeus')}><Icone nome="taca" /><span><b>Sala de troféus</b>{c.conquistas.length} de {CONQUISTAS.length} conquistas</span></button>
      <Status />
      <section><h2>Contrato</h2>
        <dl><div><dt>Clube</dt><dd>{clubeBase(c.clube).nome} (força {eu.forca})</dd></div><div><dt>Salário por jogo</dt><dd>{dinheiro(c.salario)}</dd></div><div><dt>Fama</dt><dd>{Math.round(c.fama)} de 100</dd></div></dl>
        <button className="secundario" disabled={falta > 0} onClick={C.aumento}>{falta > 0 ? `Aumento: converse daqui a ${falta} ${falta === 1 ? 'jogo' : 'jogos'}` : 'Pedir aumento'}</button>
        <button className="secundario" disabled={c.pediuSaida} onClick={() => (conf === 'sair' ? C.sair() : setConf('sair'))}>{c.pediuSaida ? 'Ouvindo propostas' : conf === 'sair' ? 'Confirmar: o técnico não vai gostar' : 'Pedir para sair'}</button>
      </section>
      <section><h2>Números</h2>
        <dl><div><dt>Nesta temporada</dt><dd>{s.gols} gols, {s.assist} assist. em {s.jogos}</dd></div><div><dt>Na carreira</dt><dd>{t.gols} gols, {t.assist} assist. em {t.jogos}</dd></div><div><dt>Títulos</dt><dd>{t.titulos}</dd></div></dl>
      </section>
      {c.historico.length > 0 && <Historico h={c.historico} />}
    </>
  );
}
function Historico({ h }: { h: K.Temporada[] }) {
  return <section><h2>Temporadas</h2><ul className="historico">{[...h].reverse().map((x) => <li key={x.ano}><Escudo id={x.clube} tam={22} /><span><b>{x.pos}º na {SERIE(x.div)}</b>{x.gols} gols, {x.assist} assist., nota {NOTA(x.media)}</span>{x.titulo && <Icone nome="taca" />}</li>)}</ul></section>;
}

// ---------- Partida ----------

const FORM = [[4, 32], [20, 12], [18, 27], [18, 41], [20, 54], [38, 20], [36, 34], [40, 48], [56, 14], [60, 33], [56, 52]] as const;
const MEU_X: Record<Posicao, number> = { recuado: 32, meio: 46, avancado: 60 };
/** Metros da cena para o campinho: atacamos para a direita. */
const noMapa = (q: { x: number; z: number }): [number, number] => [98 - q.z * 0.914, 32 + q.x * 0.88];
function Campinho({ p, sit, c1, c2, r1, r2 }: { p: TPartida; sit: Situacao | null; c1: string; c2: string; r1: string; r2: string }) {
  // Os dois times acompanham a bola; quando ela chega em você, cada um vai para onde estará na cena.
  const bola: [number, number] = sit ? noMapa(sit.bola) : [50 + p.bola * 44, 32 + Math.sin(p.min * 2.4 + p.seed % 7) * 22];
  const base = (fx: number, fy: number, i: number, lado: 1 | -1): [number, number] => {
    const m = Math.sin(p.min * 1.7 + i * 2.3 + lado) * 2.5;
    const b = sit ? 0.55 : p.bola, bx = i === 0 ? fx : Math.min(94, fx + 8 + b * lado * 18 + m), by = fy + (i ? (bola[1] - 32) * 0.22 + m : 0);
    return [lado > 0 ? bx : 100 - bx, by];
  };
  const nosso = (i: number): [number, number] => {
    const k = sit?.companheiros && i >= 8 ? sit.companheiros[i - 8] : undefined;
    return k ? noMapa(k) : base(FORM[i]![0], FORM[i]![1], i, 1);
  };
  const deles = (i: number): [number, number] => {
    if (sit && i === 0) return noMapa(sit.goleiro);
    const d = sit?.defensores[i - 1];
    return d ? noMapa(d) : base(FORM[i]![0], FORM[i]![1], i, -1);
  };
  const eu: [number, number] = sit ? [bola[0] - 2.6, bola[1]] : base(MEU_X[p.posicao] - 8, 34, 6, 1);
  const em = ([x, y]: [number, number]) => ({ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)` });
  return (
    <svg className="campinho" viewBox="0 0 100 64" aria-hidden="true">
      <g className="mapa" style={sit ? { transform: 'scale(1.55)', transformOrigin: `${bola[0]}px ${bola[1]}px` } : undefined}>
        <rect x="-60" y="-60" width="220" height="184" fill="#2f8f4e" />{[0, 2, 4, 6, 8].map((i) => <rect key={i} x={i * 10} width="10" height="64" fill="#2a8347" />)}
        <path d="M50 2V62M2 2H98V62H2ZM2 14.3H17V49.7H2M98 14.3H83V49.7H98M50 23a9 9 0 1 0 .01 0M98 28.8H99.5V35.2H98" fill="none" stroke="#fff6e0" strokeOpacity=".6" strokeWidth=".6" />
        {FORM.map((_, i) => i !== 6 && <circle key={`a${i}`} r="2" fill={c1} stroke={r1} strokeWidth=".8" style={em(nosso(i))} />)}
        {FORM.map((_, i) => <circle key={`b${i}`} r="2" fill={c2} stroke={r2} strokeWidth=".8" style={em(deles(i))} />)}
        {p.min < p.entra ? <circle r="2" fill={c1} stroke={r1} strokeWidth=".8" style={em(eu)} /> : <g className="eu-mapa" style={em(eu)}><circle r="3.6" fill={c1} stroke="#101a2b" strokeWidth=".6" /><path d="M0-3.3L1-1.1 3.3-.9 1.6.7 2.1 3 0 1.8-2.1 3-1.6.7-3.3-.9-1-1.1Z" fill="#ffc91f" stroke="#101a2b" strokeWidth=".5" strokeLinejoin="round" /></g>}
        <circle r="1.4" fill="#fff" stroke="#101a2b" strokeWidth=".6" style={em(bola)} />
      </g>
    </svg>
  );
}

/** Barra que pende para quem está melhor no jogo. */
function Momento({ v }: { v: number }) {
  const n = v > 45 ? 'Só dá nós' : v > 15 ? 'Estamos melhor' : v < -45 ? 'Pressão deles' : v < -15 ? 'Eles estão melhor' : 'Jogo equilibrado';
  return <div className="momento" role="meter" aria-label="Momento" aria-valuenow={Math.round(v)} aria-valuemin={-100} aria-valuemax={100}><span>Momento</span><i><b className={v < 0 ? 'baixo' : ''} style={v < 0 ? { right: '50%', width: `${-v / 2}%` } : { left: '50%', width: `${v / 2}%` }} /></i><em>{n}</em></div>;
}

const POSICOES: [Posicao, string, string][] = [['recuado', 'Recuado', 'mais passe'], ['meio', 'Meio', 'equilíbrio'], ['avancado', 'Avançado', 'mais chute']];
const POSTURAS: [Postura, string, string][] = [['poupar', 'Poupar', 'menos lances'], ['normal', 'Normal', 'equilíbrio'], ['tudo', 'Dar tudo', 'mais lances']];
export function Partida() {
  const c = useMinha(), rapido = C.useCarreira((s) => s.rapido), p = c?.partida;
  const aberta = p?.aberta ?? null, min = p?.min ?? 0, fim = p?.fim ?? true, ultima = p?.linhas[p.linhas.length - 1];
  const gol = !!ultima?.gol && ultima.min === min;
  useEffect(() => {
    if (fim) return;
    // Respira nos gols; corre quando nada acontece.
    const t = setTimeout(aberta !== null ? C.abrirChance : C.minuto, aberta !== null ? 1500 : (gol ? 1500 : 330) / (rapido ? 2.6 : 1));
    return () => clearTimeout(t);
  }, [min, aberta, fim, rapido, gol]);
  // Mesmo lance que a cena vai abrir: o que se vê de cima é o que se joga.
  const sit = useMemo(() => (c && p && p.aberta !== null ? situacaoDaChance(p, K.emCampo(c, p.energia).velocidade) : null), [c, p]);
  if (!c || !p) return null;
  const { rival } = K.proximoJogo(c), eu = clubeBase(c.clube), el = clubeBase(rival.id), k = K.meuClube(c), [c2, r2] = C.coresRival(eu, el);
  const v = { eu: c.nome, nos: eu.nome, eles: el.nome, colega: APELIDOS[k.craque]!, rival: APELIDOS[rival.craque]! };
  const lados = p.mandante ? [[eu, p.nos], [el, p.eles]] as const : [[el, p.eles], [eu, p.nos]] as const;
  return (
    <div className="partida">
      <header><div className="placar-tv"><Escudo id={lados[0][0].id} tam={34} /><b>{lados[0][0].sigla}</b><strong>{lados[0][1]}</strong><i>{p.fim ? 'Fim' : `${p.min}'`}</i><strong>{lados[1][1]}</strong><b>{lados[1][0].sigla}</b><Escudo id={lados[1][0].id} tam={34} /></div><Momento v={p.momento} /></header>
      <div className="campo"><Campinho p={p} sit={sit} c1={eu.c1} r1={eu.c2} c2={c2} r2={r2} />{aberta !== null && <div className="sua-vez" role="status">É com você!</div>}</div>
      <ol className="narracao" aria-live="polite">{[...p.linhas].reverse().map((l, i) => (
        <li key={p.linhas.length - i} className={`${l.quem} ${l.gol ? 'gol-linha' : ''}`}><i>{l.min}'</i>{textoLinha(l.tipo, l.texto, { ...v, time: l.quem === 'nos' ? eu.nome : el.nome, nome: l.quem === 'nos' ? v.colega : v.rival })}</li>))}</ol>
      <footer>
        <p className="meus"><span><b>{p.eu.gols}</b> gols</span><span><b>{p.eu.assist}</b> assist.</span><span><b>{p.eu.passesCertos}/{p.eu.passes}</b> passes</span><span><b>{p.eu.driblesCertos}/{p.eu.dribles}</b> dribles</span></p>
        {p.min < p.entra ? <p className="no-banco">No banco. Você entra aos {p.entra} minutos.</p> : <Barra v={p.energia} rotulo="Energia" />}
        {p.fim ? <button className="principal" onClick={C.terminar}>Ver resultado</button> : <>
          <div className="grupo tres" role="group" aria-label="Posição em campo">{POSICOES.map(([q, n, d]) => <button key={q} aria-pressed={p.posicao === q} onClick={() => C.posicao(q)}><b>{n}</b><small>{d}</small></button>)}</div>
          <div className="grupo tres" role="group" aria-label="Esforço">{POSTURAS.map(([q, n, d]) => <button key={q} aria-pressed={p.postura === q} onClick={() => C.postura(q)}><b>{n}</b><small>{d}</small></button>)}</div>
          <div className={p.capitao ? 'grupo' : ''}>{p.capitao && <button className="grito" disabled={p.gritou || aberta !== null || p.min < p.entra} onClick={C.levantar}><b>{p.gritou ? 'Time ligado' : 'Levantar o time'}</b></button>}
            <button className="secundario" aria-pressed={rapido} onClick={C.alternarRapido}>{rapido ? 'Velocidade normal' : 'Acelerar narração'}</button></div></>}
      </footer>
    </div>
  );
}

const COM_SINAL = (v: number) => `${v > 0 ? '+' : ''}${NOTA(v)}`;
/** Barra que anda de onde estava até onde chegou. `voltas`: encheu e recomeçou. */
function Cresce({ rotulo, de, para, max = 100, voltas = 0, selo }: { rotulo: string; de: number; para: number; max?: number; voltas?: number; selo: string }) {
  const pc = (v: number) => `${Math.max(0, Math.min(100, (v / max) * 100))}%`, cai = !voltas && para < de;
  const vars = { '--de': pc(de), '--para': pc(para), width: pc(cai ? de : para) } as CSSProperties;
  return (
    <div className="cresce"><span>{rotulo}</span><b className={cai ? 'menos' : 'mais'}>{selo}</b><small>{Math.round(de)} → {Math.round(para)}{max !== 100 && ` de ${max}`}</small>
      <i role="img" aria-label={`${rotulo}: de ${Math.round(de)} para ${Math.round(para)}`}><u style={vars} className={voltas ? 'volta' : cai ? 'cai-barra' : ''} />{!voltas && <s style={cai ? { ...vars, width: pc(para) } : { width: pc(de) }} className={cai ? 'encolhe' : ''} />}</i></div>
  );
}

export function PosJogo() {
  const c = useMinha()!, r = c.posJogo!;
  const v = r.nos > r.eles ? 'Vitória' : r.nos < r.eles ? 'Derrota' : 'Empate', e = r.eu;
  const linhas = [['gols', 'Gols', `${e.gols} em ${e.chutes} ${e.chutes === 1 ? 'chute' : 'chutes'}`], ['assist', 'Assistências', `${e.assist}`], ['passes', 'Passes certos', `${e.passesCertos} de ${e.passes}`], ['dribles', 'Dribles certos', `${e.driblesCertos} de ${e.dribles}`]] as const;
  // Dos outros nove jogos, os quatro que mais mexem no topo da tabela.
  const topo = classificar(c.clubes, K.meuClube(c).div).map((x) => x.id), alto = (o: { a: string; b: string }) => Math.min(topo.indexOf(o.a), topo.indexOf(o.b));
  const outros = [...r.outros].sort((a, b) => alto(a) - alto(b)).slice(0, 4);
  const parte = (item: string) => { const x = r.partes.find((q) => q.item === item); return x && <em className={x.valor < 0 ? 'menos' : 'mais'}>{COM_SINAL(x.valor)}</em>; };
  return (
    <div className="folha">
      <NovasConquistas ids={r.conquistas} />
      <div className="cartela pos">
        <h1>{v} por {Math.max(r.nos, r.eles)} a {Math.min(r.nos, r.eles)}</h1>
        <p>contra {artigo(clubeBase(r.rival).nome)} {clubeBase(r.rival).nome}. Agora {posicaoNaTabela(c, c.clube)}º na {SERIE(K.meuClube(c).div)}{r.reserva && '. Você saiu do banco'}</p>
        <div className="nota"><strong>{NOTA(r.nota)}</strong><span>{r.craque === 'eu' ? 'Craque da partida' : r.nota >= 8.5 ? 'Grande atuação' : r.nota >= 7 ? 'Boa partida' : r.nota >= 5.5 ? 'Partida regular' : 'Dia ruim'}</span></div>
        <dl>{linhas.map(([item, nome, valor]) => <div key={item}><dt>{nome}</dt><dd>{valor}{parte(item)}</dd></div>)}</dl>
        <ul className="partes" aria-label="O que mais mexeu na nota">{r.partes.filter((x) => !linhas.some(([i]) => i === x.item)).map((x) => <li key={x.item} className={x.valor < 0 ? 'menos' : 'mais'}>{NOME_ITEM[x.item]} <b>{COM_SINAL(x.valor)}</b></li>)}</ul>
        <div className="evolucao">
          <Cresce rotulo="Experiência" de={c.xp + r.pontos * K.XP_PONTO - r.xp} para={c.xp} max={K.XP_PONTO} voltas={r.pontos} selo={r.pontos > 0 ? `+${r.pontos} ${r.pontos === 1 ? 'ponto' : 'pontos'}!` : `+${r.xp}`} />
          <Cresce rotulo="Técnico" de={c.moral - r.moral} para={c.moral} selo={SINAL(r.moral)} />
          <Cresce rotulo="Elenco" de={c.elenco - r.elenco} para={c.elenco} selo={SINAL(r.elenco)} />
          <Cresce rotulo="Torcida" de={c.torcida - r.torcida} para={c.torcida} selo={SINAL(r.torcida)} />
        </div>
        <p className="ganhos"><b>+{dinheiro(r.salario + r.bonus)}</b>{r.contas > 0 && <small>Contas: -{dinheiro(r.contas)}</small>}<span>Na conta: {dinheiro(c.dinheiro)}</span></p>
        {r.atrasou && <p className="menos-texto">O dinheiro não cobriu as contas: a casa não ajudou no descanso.</p>}
        {r.patrocinio && <p>{MARCAS[r.patrocinio.marca]}: {r.patrocinio.ok ? <b>meta cumprida, +{dinheiro(r.patrocinio.premio)}</b> : 'a meta não veio, contrato encerrado.'}</p>}
      </div>
      <ul className="outros">{outros.slice(0, r.conquistas.length ? 2 : 4).map((o) => <li key={o.a}><Escudo id={o.a} tam={18} />{clubeBase(o.a).sigla} <b>{o.ga} x {o.gb}</b> {clubeBase(o.b).sigla}<Escudo id={o.b} tam={18} /></li>)}</ul>
      <div className="fim-folha preso"><button className="principal" onClick={C.seguir}>Continuar</button></div>
    </div>
  );
}

export function FimTemporada() {
  const c = useMinha()!, f = c.fimTemporada!, h = c.historico[c.historico.length - 1]!;
  return (
    <div className="folha"><div className="cartela pos">
      <Escudo id={h.clube} tam={84} />
      <h1>{f.titulo ? `Campeão da ${SERIE(f.div)}!` : f.subiu ? 'Subiu de divisão!' : f.caiu ? 'Rebaixado' : `${f.pos}º lugar na ${SERIE(f.div)}`}</h1>
      <p>{f.titulo ? (f.subiu ? 'Taça no armário e vaga na divisão de cima.' : 'O país inteiro sabe o seu nome.') : f.subiu ? 'A cidade não dormiu.' : f.caiu ? 'Ano para esquecer. Dá para recomeçar ou sair.' : 'Temporada encerrada.'}</p>
      <dl><div><dt>Seus gols</dt><dd>{h.gols}</dd></div><div><dt>Assistências</dt><dd>{h.assist}</dd></div><div><dt>Nota média</dt><dd>{NOTA(h.media)}</dd></div>{f.premio > 0 && <div><dt>Prêmio</dt><dd>{dinheiro(f.premio)}</dd></div>}</dl>
      {f.declinio && <p>Com {c.idade} anos, as pernas já pesam: velocidade, força e drible caíram um pouco.</p>}
    </div><div className="fim-folha"><button className="principal" onClick={C.seguir}>{c.aposentado ? 'Pendurar as chuteiras' : c.propostas.length ? 'Ver propostas e seguir' : 'Próxima temporada'}</button></div></div>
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
