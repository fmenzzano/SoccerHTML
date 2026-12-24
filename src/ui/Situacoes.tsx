import { useEffect, useState } from 'react';
import { PRATICAS, TUTORIAL, pratica, type Grupo } from '../data/situacoes';
import { placarPenaltis, type Partida } from '../core/partida';
import { clubeBase } from '../data/clubes';
import { companheiroEm } from '../core/passe';
import { velocidadeForte } from '../config/tuning';
import { NOMES_DRIBLE, janelaDrible, sabe } from '../core/drible';
import { Repertorio } from './Repertorio';
import { Icone } from './Icone';
import * as L from './loja';
import * as P from './pratica';

const GRUPOS: Grupo[] = ['Finalização', 'Criação', 'Bola parada'];

/** Lista para testar cada tipo de lance fora da carreira. Nada aqui muda o jogador. */
export function Situacoes() {
  const { nivel, quem } = P.usePratica(), c = L.useLoja((s) => s.salvo.carreira), eu = quem || (c ? 0 : 60), a = P.atributosDe(eu);
  return (
    <div className="situacoes">
      <p>Escolha um lance e jogue quantas vezes quiser. Nada aqui conta para a carreira.</p>
      <h2>Goleiro e marcação</h2>
      <div className="grupo tres">{P.NIVEIS.map(([n, v]) => <button key={v} aria-pressed={nivel === v} onClick={() => P.ajustar({ nivel: v })}><b>{n}</b></button>)}</div>
      <h2>Quem joga</h2>
      <div className="grupo tres">
        {c && <button aria-pressed={!eu} onClick={() => P.ajustar({ quem: 0 })}><b>{c.nome}</b></button>}
        {P.ATLETAS.map(([v]) => <button key={v} aria-pressed={eu === v} onClick={() => P.ajustar({ quem: v })}><b>Nível {v}</b></button>)}
      </div>
      <div className="quem-joga"><b>{eu ? P.ATLETAS.find(([v]) => v === eu)![1] : 'Seu jogador, como está hoje'}</b>
        <dl><div><dt>Chute mais forte</dt><dd>{Math.round(velocidadeForte(a.forca) * 3.6)} km/h</dd></div><div><dt>Tempo para driblar</dt><dd>{janelaDrible(a, nivel).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} s</dd></div></dl>
      </div>
      <details className="ver-dribles"><summary>Dribles que sabe: {NOMES_DRIBLE.filter((d) => sabe(a, d)).length} de {NOMES_DRIBLE.length}</summary><Repertorio a={a} /></details>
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

/** No alto da cena, quanto está a disputa na hora da sua batida. */
export function PlacarPenaltis({ p, nos, eles }: { p: Partida; nos: string; eles: string }) {
  const [n, e] = placarPenaltis(p.disputa!), [a, ga, b, gb] = p.mandante ? [nos, n, eles, e] : [eles, e, nos, n];
  return <div className="chapa lance"><span>{a}</span><b>{ga}</b><b>{gb}</b><span>{b}</span><i>Pênaltis</i></div>;
}

export function TopoPratica() {
  const modo = L.useLoja((s) => s.modo), p = P.usePratica();
  return modo === 'tutorial'
    ? <div className="chapa"><b>{p.passo + 1}/{TUTORIAL.length}</b><span>{TUTORIAL[p.passo]!.titulo}</span></div>
    : p.id === 'disputa' && p.placar ? <PlacarPenaltis p={p.placar} nos={clubeBase(p.clubes[0]).sigla} eles={clubeBase(p.clubes[1]).sigla} />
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
