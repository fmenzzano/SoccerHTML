import { useEffect, useState } from 'react';
import { AMOSTRAS, PRATICAS, TUTORIAL, pratica, type Grupo } from '../data/situacoes';
import { companheiroEm } from '../core/passe';
import { Icone } from './Icone';
import * as L from './loja';
import * as P from './pratica';

const GRUPOS: Grupo[] = ['Finalização', 'Criação', 'Bola parada'];

/** Lista para testar cada tipo de lance fora da carreira. Nada aqui muda o jogador. */
export function Situacoes() {
  const { nivel, meus, baixando, falhou } = P.usePratica(), c = L.useLoja((s) => s.salvo.carreira);
  return (
    <div className="situacoes">
      <p>Escolha um lance e jogue quantas vezes quiser. Nada aqui conta para a carreira.</p>
      <section className="amostra"><h2>Amostra: boneco novo</h2>
        <p>Corpo inteiro que dobra e movimentos captados de gente real. O resto do jogo continua com o boneco atual.</p>
        {AMOSTRAS.map((p) => (
          <button key={p.id} className="pratica" disabled={baixando} onClick={() => void P.abrirAmostra(p.id)}><span><b>{p.nome}</b>{p.texto}</span><Icone nome="seta" /></button>
        ))}
        {(baixando || falhou) && <p role="status">{baixando ? 'Baixando o boneco novo…' : 'Não deu para baixar o boneco novo. Confira a internet e toque de novo.'}</p>}
      </section>
      <h2>Goleiro e marcação</h2>
      <div className="grupo tres">{P.NIVEIS.map(([n, v]) => <button key={v} aria-pressed={nivel === v} onClick={() => P.ajustar({ nivel: v })}><b>{n}</b></button>)}</div>
      {c && <><h2>Quem joga</h2><div className="grupo"><button aria-pressed={meus} onClick={() => P.ajustar({ meus: true })}><b>{c.nome}</b></button><button aria-pressed={!meus} onClick={() => P.ajustar({ meus: false })}><b>Atleta nível 60</b></button></div></>}
      {GRUPOS.map((g) => (
        <section key={g}><h2>{g}</h2>
          {PRATICAS.filter((p) => p.grupo === g).map((p) => (
            <button key={p.id} className="pratica" onClick={() => P.praticar(p.id)}><span><b>{p.nome}{p.ideia && <em>Ideia nova</em>}</b>{p.texto}</span><Icone nome="seta" /></button>
          ))}
        </section>
      ))}
    </div>
  );
}
export function TelaSituacoes() {
  return <div className="folha"><h1>Situações de jogo</h1><Situacoes /><div className="fim-folha"><button className="principal" onClick={L.irParaMenu}>Voltar ao menu</button></div></div>;
}

export function Aprender() {
  return (
    <div className="folha aprender">
      <h1>Antes de assinar, quer aprender os lances?</h1>
      <ol>{TUTORIAL.map((t) => <li key={t.titulo}><b>{t.titulo}</b>{t.texto}</li>)}</ol>
      <div className="fim-folha">
        <button className="principal" onClick={P.comecarTutorial}>Aprender em 2 minutos</button>
        <button className="secundario" onClick={P.acabarTutorial}>Já sei jogar</button>
      </div>
    </div>
  );
}

export function TopoPratica() {
  const modo = L.useLoja((s) => s.modo), p = P.usePratica();
  return modo === 'tutorial'
    ? <div className="chapa"><b>{p.passo + 1}/{TUTORIAL.length}</b><span>{TUTORIAL[p.passo]!.titulo}</span></div>
    : <div className="chapa"><b>{p.certos}/{p.tentativas}</b><span>{pratica(p.id).nome}</span></div>;
}

/** Mão que mostra o gesto do passo atual, seguindo quem se move. */
export function MaoGuia() {
  const [d, setD] = useState('');
  useEffect(() => {
    const calc = () => {
      const p = L.obterPalco(), s = L.ler().sit;
      if (!p || !s) return;
      const b = p.bolaNaTela();
      let f: { x: number; y: number }, curva = 0;
      if (s.tipo === 'drible') {
        // Só aponta depois do bote: antes disso o certo é esperar.
        if (!p.emBote) { setD(''); return; }
        f = { x: b.x - s.bote!.lado * 110, y: b.y };
      } else if (s.companheiros) {
        const q = companheiroEm(s.companheiros[0]!, p.tempoAtual + (s.tipo === 'passe' ? 1.1 : 1.6));
        f = p.telaDe(q.x, 0, q.z);
      } else if (s.tipo === 'falta') { const l = s.bola.x >= 0 ? 1 : -1; f = p.telaDe(l * 2.5, 1.9, 0); curva = l * 46; } else f = p.telaDe(s.goleiro.x > 0 ? -2.7 : 2.7, 0.9, 0);
      setD(`M${b.x.toFixed(0)} ${b.y.toFixed(0)}Q${((b.x + f.x) / 2 + curva).toFixed(0)} ${((b.y + f.y) / 2).toFixed(0)} ${f.x.toFixed(0)} ${f.y.toFixed(0)}`);
    };
    calc();
    const t = setInterval(calc, 100);
    return () => clearInterval(t);
  }, []);
  if (!d) return null;
  return (
    <svg className="guia" aria-hidden="true"><path d={d} fill="none" stroke="#fff6e0" strokeWidth="5" strokeLinecap="round" strokeDasharray="1 13" />
      <g className="mao" style={{ offsetPath: `path('${d}')` }}><circle r="24" fill="#ffc91f" fillOpacity=".35" /><circle r="12" fill="#ffc91f" stroke="#101a2b" strokeWidth="4" /></g></svg>
  );
}
