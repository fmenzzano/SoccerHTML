import { Suspense, lazy, useEffect, useRef, useState, type CSSProperties } from 'react';
import { APP } from '../config/app';
import { curvaDaFalta } from '../core/falta';
import { T } from '../config/tuning';
import { CHUTES } from '../core/desafio';
import { CENARIOS, cenario, avaliarDesafio, narrar } from '../data/narracao';
import { carregar, salvoInicial } from '../save/local';
import { Palco } from '../scene/palco';
import { Continuar, Icone } from './Icone';
import * as L from './loja';
import * as C from './carreira';
import { Janela } from './Janela';
import { Vento } from './Vento';
import { Aposentado, Casa, Contrato, Criar, FimTemporada, DisputaDeExemplo, Partida, PosJogo } from './Telas';
import { Conta } from './Conta';
import { TelaTaca } from './Taca';
import { PlacarAmistoso } from './Amistoso';
import { CampoOnline, TelaOnline } from './Online';
import * as O from './duelo';
import { Aprender, MaoGuia, TelaSituacoes, PlacarPenaltis, TopoPratica } from './Situacoes';
import * as P from './pratica';
import { TUTORIAL, pratica } from '../data/situacoes';
import { clubeBase } from '../data/clubes';
import { meuTime, proximoJogo } from '../core/carreira';
import { Aviso } from './Atleta';
import { TREINO } from '../core/treino';
import { carregarAtleta } from '../scene/atleta';
import { NOME_ATRIBUTO } from '../data/textos';

const PARAMS = new URLSearchParams(location.search);
const DEBUG = PARAMS.get('debug') === '1';
/** Porta dos testes de navegador, sem o painel por cima. */
const TESTE = DEBUG || PARAMS.get('teste') === '1';
const Painel = lazy(() => import('./Painel'));

export function App() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const tela = L.useLoja((s) => s.tela);
  const semContexto = L.useLoja((s) => s.semContexto), sitId = L.useLoja((s) => (s.tela === 'jogo' ? s.sit?.seed ?? 0 : 0));

  useEffect(() => {
    const p = new Palco(canvas.current!, { decidiu: L.decidiu, mostrou: L.mostrou, driblou: L.driblou, acabou: () => undefined, fase: L.mudarFase, dica: L.mostrarDica, arraste: L.mudarArraste, contexto: L.mudarContexto }, TESTE && PARAMS.has('leve'));
    p.debug = DEBUG;
    p.qualidadeFixa = TESTE && PARAMS.has('fixa');
    L.definirPalco(p);
    if (TESTE) (window as unknown as Record<string, unknown>).__jogo = { palco: p, loja: L, carreira: C, pratica: P, T, online: O };
    O.lerConvite();
    let vivo = true;
    const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // A fonte entra nos números das camisas e nas placas; não vale travar o jogo por ela.
    const fonte = Promise.race([document.fonts.load("800 40px 'Barlow Condensed'"), new Promise((r) => setTimeout(r, 1200))]);
    // O corpo dos jogadores baixa junto com o jogo. Internet ruim não prende ninguém: entra o boneco simples e troca depois.
    const corpo = (vezes: number): Promise<void> => carregarAtleta().then((a) => { p.pacote = a; }, () => { if (vivo && vezes) setTimeout(() => void corpo(vezes - 1), 5000); });
    const elenco = Promise.race([corpo(6), new Promise<void>((r) => setTimeout(r, 7000))]);
    void Promise.all([carregar(salvoInicial(reduzir)), fonte, elenco]).then(([s]) => { if (vivo) L.iniciar(s); });
    return () => { vivo = false; L.definirPalco(null); p.destruir(); };
  }, []);

  return (
    <div className="moldura" data-tela={tela} data-debug={DEBUG || undefined}>
      <canvas ref={canvas} className="palco" aria-label="Campo de jogo. Arraste da bola até o gol para chutar." />
      {tela === 'jogo' && <Jogo />}
      {tela === 'menu' && <Menu />}
      {tela === 'placar' && <Placar />}
      {tela === 'criar' && <Criar />}
      {tela === 'contrato' && <Contrato />}
      {tela === 'casa' && <Casa />}
      {tela === 'partida' && <Partida />}
      {tela === 'posjogo' && <PosJogo />}
      {tela === 'taca' && <TelaTaca />}
      {tela === 'online' && <TelaOnline />}
      {tela === 'temporada' && <FimTemporada />}
      {tela === 'janela' && <Janela />}
      {tela === 'fim' && <Aposentado />}
      {tela === 'situacoes' && <TelaSituacoes />}
      {tela === 'disputa' && <DisputaDeExemplo />}
      {tela === 'aprender' && <Aprender />}
      {tela === 'conta' && <Conta fechar={() => C.abrir('mais')} trocou={L.irParaMenu} />}
      {/* Cortina que abre a cada ida e volta do campo 3D. */}
      <div key={`${tela}-${sitId}`} className={`varre varre-${tela}`} aria-hidden="true"><i /><i /></div>
      {semContexto && <div className="aviso" role="status">Recuperando a imagem…</div>}
      {DEBUG && <Suspense fallback={null}><Painel /></Suspense>}
      <div className="deitado">Vire o celular em pé para jogar</div>
    </div>
  );
}

function Mudo() {
  const mudo = L.useLoja((s) => s.salvo.opcoes.mudo);
  return <button className="redondo" onClick={() => L.opcao('mudo')} aria-label={mudo ? 'Ligar som' : 'Desligar som'} aria-pressed={mudo}><Icone nome={mudo ? 'mudo' : 'som'} /></button>;
}

function Jogo() {
  const s = L.useLoja();
  const { modo, sit, fase, resultado, dica } = s;
  const mirando = fase === 'mira' || fase === 'entrada', palco = L.obterPalco(), fila = palco?.fila;
  if (modo === 'online') return <>
    <CampoOnline />
    {dica && !resultado && mirando && <div key={dica.n} className="dica" role="status">{dica.texto}</div>}
    {resultado && sit && fase !== 'replay' && <Manchete />}
    {fase === 'replay' && <button className="replay" onClick={() => L.obterPalco()?.encerrar()}><b>Replay</b> toque para pular</button>}
  </>;
  return (
    <>
      <header className="topo">
        {modo === 'desafio' ? <Tabela /> : modo === 'treino' && sit ? (
          <div className="chapa"><b>{s.gols}/{s.tentativas}</b><span>{CENARIOS[s.treino].nome}</span></div>
        ) : modo === 'partida' ? <PlacarLance /> : modo === 'amistoso' ? <PlacarAmistoso /> : modo === 'teste' ? <MarcasTeste /> : modo === 'treinoClube' ? <MarcasTreino /> : modo === 'situacao' || modo === 'tutorial' ? <TopoPratica /> : <div className="marca">{APP.nome}</div>}
        <div className="botoes">
          <Mudo />
          {modo === 'tutorial' && <button className="pular" onClick={P.sairDaPratica}>Pular</button>}
          {modo === 'situacao' && <button className="redondo" onClick={P.sairDaPratica} aria-label="Voltar às situações"><Icone nome="x" /></button>}
          {(modo === 'desafio' || modo === 'treino') && <button className="redondo" onClick={L.irParaMenu} aria-label="Voltar ao menu"><Icone nome="casa" /></button>}
        </div>
      </header>
      {!mirando && sit && sit.vento !== 0 && (fase === 'golpe' || fase === 'voo') && <div className="contexto parado"><Vento s={sit} /></div>}
      {mirando && sit && (
        <div className="contexto">
          {modo !== 'primeiro' && modo !== 'tutorial' && <strong>{modo === 'situacao' ? pratica(P.usePratica.getState().id).nome : fila ? `Marcador ${fila.vez + 1} de ${fila.total}` : cenario(sit).nome}</strong>}
          <span>{modo === 'situacao' && sit.tipo === 'drible' && pratica(P.usePratica.getState().id).como ? pratica(P.usePratica.getState().id).como : modo === 'primeiro' ? 'Põe o dedo na bola e arrasta até o gol' : modo === 'tutorial' ? TUTORIAL[P.usePratica.getState().passo]!.texto : sit.capitao && sit.companheiros ? 'Capitão: toque em um companheiro para ele correr, depois passe' : palco?.podeBater ? 'Espere o bote e puxe, ou bata daqui' : sit.escanteio ? 'Mire em quem ataca a área. Aqui não há impedimento' : sit.meio ? cenario(sit).como : CENARIOS[L.obterPalco()?.tipoAtual ?? sit.tipo].como}</span>
          {modo === 'tutorial' && sit.tipo === 'falta' && <CurvaPorNivel />}
          <Vento s={sit} />
        </div>
      )}
      {mirando && modo === 'primeiro' && !s.arrastando && <Dedo />}
      {fase === 'mira' && modo === 'tutorial' && !s.arrastando && !L.obterPalco()?.vezDoColega && <MaoGuia />}
      {fase === 'mira' && sit?.tipo === 'falta' && modo !== 'tutorial' && !s.arrastando && !palco?.vezDoColega && <div className="guia-tarde"><MaoGuia /></div>}
      {sit?.tipo === 'falta' && (fase === 'golpe' || fase === 'voo') && !palco?.vezDoColega && <Curvar />}
      {dica && !resultado && <div key={dica.n} className={`dica ${sit?.tipo === 'drible' || fase === 'finta' ? 'no-alto' : ''}`} role="status">{dica.texto}</div>}
      {mirando && palco?.podeBater && <Bater />}
      {resultado && sit && fase !== 'replay' && <Manchete />}
      {fase === 'replay' && <button className="replay" onClick={() => L.obterPalco()?.encerrar()}><b>Replay</b> toque para pular</button>}
      {fase === 'fim' && resultado && (modo === 'partida' || modo === 'amistoso' ? <VoltaSozinho /> : <Depois />)}
      {modo === 'partida' && <Aviso />}
    </>
  );
}

/** Tocar chuta; arrastar a partir daqui ainda é drible. O polegar descansa bem em cima do botão. */
function Bater() {
  const pontos = useRef<{ x: number; y: number; t: number }[]>([]), driblou = useRef(false);
  const ponto = (e: React.PointerEvent) => ({ x: e.clientX, y: e.clientY, t: e.timeStamp / 1000 });
  return <button className="bater" onPointerDown={(e) => { pontos.current = [ponto(e)]; driblou.current = false; }}
    onPointerMove={(e) => { if (!pontos.current.length || driblou.current) return; pontos.current.push(ponto(e)); driblou.current = L.obterPalco()?.puxarDe(pontos.current) ?? false; }}
    onClick={() => { if (!driblou.current) L.obterPalco()?.bater(); }}><Icone nome="bola" />Chutar</button>;
}

/** Tutorial da falta: a mesma arrastadinha feita por três jogadores. O desvio desenhado é o que o jogo calcula. */
const CURVAS = [50, 70, 95].map((n) => ({ n, m: curvaDaFalta({ finalizacao: n, forca: 65, efeito: n, mentalidade: n }) }));
function CurvaPorNivel() {
  const maior = CURVAS.at(-1)!.m;
  return <ul className="curvas">{CURVAS.map(({ n, m }) => { const x = 14 + (m / maior) * 40; return <li key={n}>
    <svg viewBox="0 0 64 52" aria-hidden="true"><path d="M4 16V4H60V16" fill="none" stroke="#fff6e0" strokeWidth="2.500" /><path d="M14 48V8" stroke="#fff6e0" strokeWidth="1.500" strokeDasharray="2 4" /><path d={`M14 48Q14 26 ${x} 9`} fill="none" stroke="#ffc91f" strokeWidth="2.500" strokeLinecap="round" /><circle cx={x} cy="9" r="4" fill="#ffc91f" /></svg>
    <span>Efeito <b>{n}</b></span></li>; })}</ul>;
}

/** Falta no ar: as setas lembram da arrastadinha e a do lado escolhido fica acesa. */
function Curvar() {
  const caixa = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let q = 0;
    const ver = () => {
      const p = L.obterPalco(), u = p?.curvaNoAr ?? 0;
      if (caixa.current) { caixa.current.style.opacity = p?.podePuxar || u ? '1' : '0'; caixa.current.dataset.lado = u < 0 ? 'esq' : u > 0 ? 'dir' : ''; }
      q = requestAnimationFrame(ver);
    };
    ver();
    return () => cancelAnimationFrame(q);
  }, []);
  return <div className="curvar" ref={caixa}><Seta /><b>Curva</b><Seta /></div>;
}
const Seta = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4l7 8-7 8M13 4l7 8-7 8" fill="none" stroke="currentColor" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round" /></svg>;

function PlacarLance() {
  const p = C.useCarreira((s) => s.antes), c = L.useLoja((s) => s.salvo.carreira);
  if (!p || !c) return null;
  const eu = clubeBase(meuTime(c).id).sigla, el = clubeBase(proximoJogo(c).rival.id).sigla;
  if (p.disputa) return <PlacarPenaltis p={p} nos={eu} eles={el} />;
  const [a, ga, b, gb] = p.mandante ? [eu, p.nos, el, p.eles] : [el, p.eles, eu, p.nos];
  return <div className="chapa lance"><span>{a}</span><b>{ga}</b><b>{gb}</b><span>{b}</span><i>{p.min}'</i><u className={p.energia < 55 ? 'cansado' : ''} role="img" aria-label={`Energia: ${Math.round(p.energia)}%`}><s style={{ width: `${p.energia}%` }} /></u></div>;
}
function MarcasTreino() {
  const { k, i, marcas } = C.useCarreira((s) => s.treino), fim = L.useLoja((s) => s.resultado !== null);
  return <div className="tabela"><div className="chapa"><span>Treino: {NOME_ATRIBUTO[k]}</span></div><ol>{Array.from({ length: TREINO.tentativas }, (_, n) => {
    const m = n < i || fim ? marcas[n] : undefined;
    return <li key={n} className={m === undefined ? (n === i ? 'vez' : '') : m ? 'gol' : 'nao'}>{m === undefined ? n + 1 : <Icone nome={m ? 'bola' : 'x'} />}</li>;
  })}</ol></div>;
}
function MarcasTeste() {
  const { i, marcas } = C.useCarreira((s) => s.teste), fim = L.useLoja((s) => s.resultado !== null);
  return <div className="tabela"><div className="chapa"><span>Teste, lance {i + 1} de {C.TESTES}</span></div><ol>{Array.from({ length: C.TESTES }, (_, k) => {
    const m = k < i || fim ? marcas[k] : undefined;
    return <li key={k} className={m === undefined ? (k === i ? 'vez' : '') : m ? 'gol' : 'nao'}>{m === undefined ? k + 1 : <Icone nome={m ? 'bola' : 'x'} />}</li>;
  })}</ol></div>;
}

function Tabela() {
  const { marcas, vistas } = L.useLoja();
  const v = marcas.slice(0, vistas);
  return (
    <div className="tabela">
      <div className="chapa"><b>{L.total(v)}</b><span>pontos</span></div>
      <ol aria-label={`${L.totalGols(v)} gols em ${v.length} chutes`}>
        {Array.from({ length: CHUTES }, (_, i) => {
          const m = v[i];
          return <li key={i} className={m ? (m.gol ? 'gol' : 'nao') : i === v.length ? 'vez' : ''}>{m ? <Icone nome={m.gol ? 'bola' : 'x'} /> : i + 1}</li>;
        })}
      </ol>
    </div>
  );
}

function Manchete() {
  const { resultado, sit } = L.useLoja();
  const colega = L.obterPalco()?.vezDoColega;
  const online = L.ler().modo === 'online' ? O.manchete(resultado!) : null;
  const n = online ?? (!colega ? narrar(resultado!, sit!) : L.obterPalco()!.sobra ? (resultado!.gol ? { titulo: 'GOL NA SOBRA!', sub: 'O goleiro soltou seu chute e o companheiro guardou.' } : { titulo: 'QUASE!', sub: 'Sobrou para o companheiro, mas não entrou.' }) : resultado!.gol ? { titulo: 'ASSISTÊNCIA!', sub: 'Passe seu, gol do companheiro.' } : { titulo: 'QUASE!', sub: 'O passe foi bom. A finalização, não.' });
  const c = resultado!.comando;
  const selo = !colega && sit!.temAnel && resultado!.desfecho !== 'desarme'
    ? { perfeito: 'Contato perfeito', bom: 'Bom contato', ruim: c.atrasoContato < 0 ? 'Pegou cedo' : 'Pegou tarde' }[c.contato] : null;
  // Passe e jogada de meio: recado pequeno, que não cobre o lance.
  const leve = !resultado!.gol && (!!sit!.companheiros || !!sit!.meio);
  return (
    <div className={`manchete ${leve ? 'leve' : ''} ${(online ? online.bom : resultado!.gol || resultado!.desfecho === 'recebido') ? 'feliz' : 'triste'}`} role="status">
      <h2>{sit!.companheiros && !colega && <i className={resultado!.desfecho === 'recebido' ? 'certo' : 'errado'} aria-hidden="true">{resultado!.desfecho === 'recebido' ? '✓' : '✕'}</i>}{n.titulo}</h2>
      <p>{n.sub}</p>
      {selo && selo !== n.sub && <em className={c.contato}>{selo}</em>}
    </div>
  );
}

/** Na partida o jogo volta sozinho. Passe e drible: a manchete já deu o recado, segue direto. Chute: o botão vai enchendo, e tocar adianta. */
function VoltaSozinho() {
  const { resultado: r, sit: s } = L.useLoja(), direto = !L.obterPalco()?.vezDoColega && !r!.gol && (!!s!.companheiros || !!s!.meio || s!.tipo === 'drible' || r!.desfecho === 'desarme'), ms = direto ? 250 : 1600;
  useEffect(() => { const t = setTimeout(L.proximo, ms); return () => clearTimeout(t); }, [ms]);
  return <div className="depois" onClick={L.proximo}>{!direto && <button className="principal enchendo" style={{ '--ms': `${ms}ms` } as CSSProperties}><span>Voltar ao jogo</span></button>}</div>;
}
function Depois() {
  const { modo, marcas, pontos, resultado } = L.useLoja();
  const acabou = modo === 'desafio' && marcas.length >= CHUTES;
  const tut = P.usePratica();
  const texto = modo === 'tutorial' ? (!tut.acertou ? 'Tentar de novo' : tut.passo + 1 < TUTORIAL.length ? `Próximo: ${TUTORIAL[tut.passo + 1]!.titulo}` : 'Pronto, vamos jogar') : modo === 'situacao' ? (tut.id === 'disputa' ? 'Voltar à disputa' : 'De novo') : modo === 'treinoClube' ? (C.useCarreira.getState().treino.i + 1 < TREINO.tentativas ? 'Próxima tentativa' : 'Ver o que rendeu') : modo === 'teste' ? (C.useCarreira.getState().teste.i + 1 < C.TESTES ? 'Próximo lance' : 'Ouvir o técnico') : modo === 'primeiro' ? (resultado!.gol ? 'Começar a carreira' : 'Chutar de novo') : acabou ? 'Ver resultado' : 'Próximo chute';
  return (
    <div className="depois" onClick={L.proximo}>
      {pontos && pontos.itens.length > 0 && (
        <ul className="extrato">{pontos.itens.map((i) => <li key={i.nome}><span>{i.nome}</span><b>+{i.pontos}</b></li>)}</ul>
      )}
      {modo === 'tutorial' && tut.acertou && <p className="licao">{TUTORIAL[tut.passo]!.certo}</p>}
      <button className="principal">{texto}</button>
      {modo === 'situacao' && <button className="texto" onClick={(e) => { e.stopPropagation(); P.sairDaPratica(); }}>Outras situações</button>}
      {modo === 'primeiro' && <button className="texto" onClick={(e) => { e.stopPropagation(); L.irParaMenu(); }}>Ir para o menu</button>}
    </div>
  );
}

function Dedo() {
  return (
    <svg className="dedo" viewBox="0 0 100 200" aria-hidden="true">
      <path d="M50 186C48 130 58 80 74 26" fill="none" stroke="#fff6e0" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 9" />
      <g className="mao"><circle r="13" fill="#ffc91f" fillOpacity=".35" /><circle r="7" fill="#ffc91f" stroke="#101a2b" strokeWidth="2.5" /></g>
    </svg>
  );
}

function Menu() {
  const { salvo } = L.useLoja();
  const [opcoes, abrir] = useState(false);
  const [conta, setConta] = useState(false);
  const [nova, setNova] = useState(false), [livre, setLivre] = useState(!!salvo.desafio);
  const c = salvo.carreira;
  if (conta) return <Conta fechar={() => setConta(false)} trocou={() => setConta(false)} />;
  const d = salvo.desafio;
  return (
    <div className="menu">
      <div className="titulo">
        <h1>{APP.nome}</h1>
        {salvo.recorde > 0 && <p className="recorde"><Icone nome="taca" />Recorde <b>{salvo.recorde}</b> pontos, <b>{salvo.recordeGols}</b> gols</p>}
      </div>
      <div className="canto"><Mudo /><button className="redondo" onClick={() => abrir(true)} aria-label="Opções"><Icone nome="ajuste" /></button></div>
      {opcoes ? <Opcoes fechar={() => abrir(false)} conta={() => { abrir(false); setConta(true); }} /> : (
        <div className="acoes">
          <button className="principal" onClick={() => C.abrir()}>{c ? <>Continuar com {c.nome}<small>{clubeBase(c.clube).nome}, ano {c.ano}</small></> : 'Começar carreira'}</button>
          {c && (nova ? (
            <div className="recomecar" role="alertdialog" aria-label="Nova carreira"><p>Começar do zero? {c.nome} sai de cena quando você assinar o novo contrato.</p>
              <div className="grupo"><button onClick={() => setNova(false)}><b>Cancelar</b></button><button aria-pressed onClick={C.recomecar}><b>Começar do zero</b></button></div></div>
          ) : <button className="secundario" onClick={() => setNova(true)}>Nova carreira</button>)}
          {!c && <button className="secundario" onClick={() => setConta(true)}>Já tenho uma carreira</button>}
          <button className="secundario" onClick={O.abrirOnline}>Jogar online</button>
          <button className="secundario" aria-expanded={livre} onClick={() => setLivre(!livre)}>Treino livre e desafio</button>
          {livre && <>
          <div className="figurinhas">
            {(['parada', 'rolando', 'falta'] as const).map((t) => (
              <button key={t} className={`figurinha ${t}`} onClick={() => L.comecarTreino(t)}><Icone nome={t} /><span>{CENARIOS[t].nome}</span></button>
            ))}
          </div>
          {d ? (
            <>
              <button className="secundario" onClick={() => L.comecarDesafio(true)}>Continuar no chute {d.marcas.length + 1}</button>
              <button className="texto" onClick={() => L.comecarDesafio()}>Começar outro desafio</button>
            </>
          ) : <button className="secundario" onClick={() => L.comecarDesafio()}>Desafio: 10 chutes</button>}
          <button className="secundario" onClick={() => P.abrirSituacoes('menu')}>Situações de jogo</button></>}
        </div>
      )}
    </div>
  );
}

function Opcoes({ fechar, conta }: { fechar: () => void; conta: () => void }) {
  const o = L.useLoja((s) => s.salvo.opcoes), c = L.useLoja((s) => s.salvo.carreira);
  const [certeza, setCerteza] = useState(false);
  const linha = (k: 'mudo' | 'reduzir' | 'maisTempo', t: string, d: string, ligado: boolean) => (
    <button className="opcao" role="switch" aria-checked={ligado} onClick={() => L.opcao(k)}><span><b>{t}</b>{d}</span><i>{ligado ? 'Sim' : 'Não'}</i></button>
  );
  return (
    <div className="acoes opcoes">
      <h2>Opções</h2>
      {linha('mudo', 'Som', 'Torcida, chute e apito', !o.mudo)}
      {linha('reduzir', 'Menos movimento', 'Câmera parada e sem tremor', o.reduzir)}
      {linha('maisTempo', 'Mais tempo', 'O anel aceita uma margem maior', o.maisTempo)}
      <button className="opcao" onClick={P.comecarTutorial}><span><b>Aprender a jogar</b>Os seis lances, passo a passo</span><Icone nome="apito" /></button>
      <button className="opcao" onClick={conta}><span><b>Salvar ou abrir carreira</b>Em arquivo, para usar em outro aparelho</span><Icone nome="nuvem" /></button>
      {c && <button className="texto" onClick={() => { if (certeza) { C.apagar(); fechar(); } else setCerteza(true); }}>{certeza ? `Confirmar: apagar ${c.nome} para sempre` : 'Apagar carreira'}</button>}
      <button className="principal" onClick={fechar}>Pronto</button>
    </div>
  );
}

function Placar() {
  const { marcas, bateuRecorde, salvo } = L.useLoja();
  const gols = L.totalGols(marcas);
  return (
    <div className="placar">
      <div className="cartela">
        {bateuRecorde && <strong className="faixa">Novo recorde</strong>}
        <p className="numero">{gols}<small>{gols === 1 ? 'gol' : 'gols'} em {CHUTES}</small></p>
        <p className="pontos"><b>{L.total(marcas)}</b> pontos{!bateuRecorde && <span>Recorde: {salvo.recorde}</span>}</p>
        <ol>{marcas.map((m, i) => <li key={i} className={m.gol ? 'gol' : 'nao'}><Icone nome={m.gol ? 'bola' : 'x'} /><span>{m.pontos}</span></li>)}</ol>
        <p>{avaliarDesafio(gols)}</p>
      </div>
      <Continuar texto="Jogar de novo" aoTocar={() => L.comecarDesafio()} />
      <button className="texto" onClick={L.irParaMenu}>Menu</button>
    </div>
  );
}
