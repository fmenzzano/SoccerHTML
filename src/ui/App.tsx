import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { APP } from '../config/app';
import { T } from '../config/tuning';
import { CHUTES } from '../core/desafio';
import { CENARIOS, avaliarDesafio, narrar } from '../data/narracao';
import { carregar, salvoInicial } from '../save/local';
import { Palco } from '../scene/palco';
import { Continuar, Icone } from './Icone';
import * as L from './loja';

const PARAMS = new URLSearchParams(location.search);
const DEBUG = PARAMS.get('debug') === '1';
/** Porta dos testes de navegador, sem o painel por cima. */
const TESTE = DEBUG || PARAMS.get('teste') === '1';
const Painel = lazy(() => import('./Painel'));

export function App() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const tela = L.useLoja((s) => s.tela);
  const semContexto = L.useLoja((s) => s.semContexto);

  useEffect(() => {
    const p = new Palco(canvas.current!, { decidiu: L.decidiu, mostrou: L.mostrou, acabou: () => undefined, fase: L.mudarFase, dica: L.mostrarDica, arraste: L.mudarArraste, contexto: L.mudarContexto }, TESTE && PARAMS.has('leve'));
    p.debug = DEBUG;
    p.qualidadeFixa = TESTE && PARAMS.has('fixa');
    L.definirPalco(p);
    if (TESTE) (window as unknown as Record<string, unknown>).__jogo = { palco: p, loja: L, T };
    let vivo = true;
    const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // A fonte entra nos números das camisas e nas placas; não vale travar o jogo por ela.
    const fonte = Promise.race([document.fonts.load("800 40px 'Barlow Condensed'"), new Promise((r) => setTimeout(r, 1200))]);
    void Promise.all([carregar(salvoInicial(reduzir)), fonte]).then(([s]) => { if (vivo) L.iniciar(s); });
    return () => { vivo = false; L.definirPalco(null); p.destruir(); };
  }, []);

  return (
    <div className="moldura" data-tela={tela} data-debug={DEBUG || undefined}>
      <canvas ref={canvas} className="palco" aria-label="Campo de jogo. Arraste da bola até o gol para chutar." />
      {tela === 'jogo' && <Jogo />}
      {tela === 'menu' && <Menu />}
      {tela === 'placar' && <Placar />}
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
  const mirando = fase === 'mira' || fase === 'entrada';
  return (
    <>
      <header className="topo">
        {modo === 'desafio' ? <Tabela /> : modo === 'treino' && sit ? (
          <div className="chapa"><b>{s.gols}/{s.tentativas}</b><span>{CENARIOS[s.treino].nome}</span></div>
        ) : <div className="marca">{APP.nome}</div>}
        <div className="botoes">
          <Mudo />
          {modo !== 'primeiro' && <button className="redondo" onClick={L.irParaMenu} aria-label="Voltar ao menu"><Icone nome="casa" /></button>}
        </div>
      </header>
      {mirando && sit && (
        <div className="contexto">
          {modo !== 'primeiro' && <strong>{CENARIOS[sit.tipo].nome}</strong>}
          <span>{modo === 'primeiro' ? 'Põe o dedo na bola e arrasta até o gol' : CENARIOS[sit.tipo].como}</span>
          {sit.vento !== 0 && <span className="vento"><i style={{ transform: sit.vento < 0 ? 'scaleX(-1)' : undefined }}><Icone nome="seta" /></i>Vento para a {sit.vento < 0 ? 'esquerda' : 'direita'}, {Math.abs(sit.vento) > 0.55 ? 'forte' : 'fraco'}</span>}
        </div>
      )}
      {mirando && modo === 'primeiro' && !s.arrastando && <Dedo />}
      {dica && !resultado && <div key={dica.n} className="dica" role="status">{dica.texto}</div>}
      {resultado && sit && fase !== 'replay' && <Manchete />}
      {fase === 'replay' && <button className="replay" onClick={() => L.obterPalco()?.encerrar()}><b>Replay</b> toque para pular</button>}
      {fase === 'fim' && resultado && <Depois />}
    </>
  );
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
  const n = narrar(resultado!, sit!);
  const c = resultado!.comando;
  const selo = sit!.temAnel && resultado!.desfecho !== 'desarme'
    ? { perfeito: 'Contato perfeito', bom: 'Bom contato', ruim: c.atrasoContato < 0 ? 'Pegou cedo' : 'Pegou tarde' }[c.contato] : null;
  return (
    <div className={`manchete ${resultado!.gol ? 'feliz' : 'triste'}`} role="status">
      <h2>{n.titulo}</h2>
      <p>{n.sub}</p>
      {selo && selo !== n.sub && <em className={c.contato}>{selo}</em>}
    </div>
  );
}

function Depois() {
  const { modo, marcas, pontos, resultado } = L.useLoja();
  const acabou = modo === 'desafio' && marcas.length >= CHUTES;
  const texto = modo === 'primeiro' ? (resultado!.gol ? 'Encarar 10 chutes' : 'Chutar de novo') : acabou ? 'Ver resultado' : 'Próximo chute';
  return (
    <div className="depois" onClick={L.proximo}>
      {pontos && pontos.itens.length > 0 && (
        <ul className="extrato">{pontos.itens.map((i) => <li key={i.nome}><span>{i.nome}</span><b>+{i.pontos}</b></li>)}</ul>
      )}
      <button className="principal">{texto}</button>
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
  const d = salvo.desafio;
  return (
    <div className="menu">
      <div className="titulo">
        <h1>{APP.nome}</h1>
        {salvo.recorde > 0 && <p className="recorde"><Icone nome="taca" />Recorde <b>{salvo.recorde}</b> pontos, <b>{salvo.recordeGols}</b> gols</p>}
      </div>
      <div className="canto"><Mudo /><button className="redondo" onClick={() => abrir(true)} aria-label="Opções"><Icone nome="ajuste" /></button></div>
      {opcoes ? <Opcoes fechar={() => abrir(false)} /> : (
        <div className="acoes">
          <h2>Treino livre</h2>
          <div className="figurinhas">
            {(['parada', 'rolando', 'falta'] as const).map((t) => (
              <button key={t} className={`figurinha ${t}`} onClick={() => L.comecarTreino(t)}><Icone nome={t} /><span>{CENARIOS[t].nome}</span></button>
            ))}
          </div>
          {d ? (
            <>
              <button className="principal" onClick={() => L.comecarDesafio(true)}>Continuar no chute {d.marcas.length + 1}</button>
              <button className="texto" onClick={() => L.comecarDesafio()}>Começar outro desafio</button>
            </>
          ) : <button className="principal" onClick={() => L.comecarDesafio()}>Desafio: 10 chutes</button>}
        </div>
      )}
    </div>
  );
}

function Opcoes({ fechar }: { fechar: () => void }) {
  const o = L.useLoja((s) => s.salvo.opcoes);
  const linha = (k: 'mudo' | 'reduzir' | 'maisTempo', t: string, d: string, ligado: boolean) => (
    <button className="opcao" role="switch" aria-checked={ligado} onClick={() => L.opcao(k)}><span><b>{t}</b>{d}</span><i>{ligado ? 'Sim' : 'Não'}</i></button>
  );
  return (
    <div className="acoes opcoes">
      <h2>Opções</h2>
      {linha('mudo', 'Som', 'Torcida, chute e apito', !o.mudo)}
      {linha('reduzir', 'Menos movimento', 'Câmera parada e sem tremor', o.reduzir)}
      {linha('maisTempo', 'Mais tempo', 'O anel aceita uma margem maior', o.maisTempo)}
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
