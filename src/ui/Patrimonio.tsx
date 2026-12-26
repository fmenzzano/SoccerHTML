import { useState } from 'react';
import { APARENCIA, type Aparencia } from '../data/aparencia';
import { dinheiro } from '../data/textos';
import { APLICACOES, CARROS, CASAS, EQUIPE, NEGOCIOS, VERANEIOS, type Aplicacao, type Funcao, type Negocio } from '../data/vida';
import * as P from '../core/patrimonio';
import { TRADER } from '../core/trader';
import { Busto, Par } from './Avatar';
import { Barra, corDe } from './Barras';
import { Icone } from './Icone';
import { Foto } from './Visual';
import { faltaAbrir } from '../core/abertura';
import type { Carreira } from '../core/carreira';
import { Quadro } from './Bem';
import { Compra } from './Compra';
import { Movimento } from './Quantia';
import { Trader } from './Trader';
import * as C from './carreira';
import * as L from './loja';

const useMinha = () => L.useLoja((s) => s.salvo.carreira)!;
const pc = (v: number) => `${(v * 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%`;

export function Folgas() {
  const c = useMinha(), [quer, setQuer] = useState<number | null>(null), q = quer === null ? null : VERANEIOS[quer]!;
  return (
    <>
      {q && <Compra nome={q.nome} preco={q.preco} saldo={c.dinheiro} foto={<Quadro tipo="praia" n={quer!} />} linhas={[`+${q.descanso} de energia em cada espaço livre da semana.`, `Contas: ${dinheiro(q.custo)} a cada jogo.`, 'Vale o melhor lugar que você tiver.']} pronto="já espera por você." comprar={() => C.viver((x) => P.comprarVeraneio(x, quer!), '')} fechar={() => setQuer(null)} />}
      <p>Semana com espaço livre vira folga aqui. Quanto melhor o lugar, mais energia volta.</p>
      <ul className="bens">{VERANEIOS.map((x, n) => { const tem = c.patrimonio.veraneios.includes(n); return (
        <li key={x.nome} className={tem ? 'usa' : ''}><Quadro tipo="praia" n={n} /><div><b>{x.nome}</b><small>{x.frase}</small><p>+{x.descanso} de energia por espaço livre</p><p>Contas: {dinheiro(x.custo)} por jogo</p></div>
          <button disabled={tem || c.dinheiro < x.preco} onClick={() => setQuer(n)}>{tem ? 'É seu' : dinheiro(x.preco)}</button></li>); })}</ul>
    </>
  );
}

export function Negocios() {
  const c = useMinha(), [quer, setQuer] = useState<Negocio | null>(null), [vende, setVende] = useState(''), total = NEGOCIOS.reduce((s, q) => s + P.quantos(c, q.id) * q.rende, 0);
  return (
    <>
      {quer && <Compra nome={quer.nome} preco={quer.preco} saldo={c.dinheiro} foto={<Quadro tipo="negocio" n={quer.id} />} linhas={[`Rende ${dinheiro(quer.rende)} por jogo.`, 'De vez em quando fica vago e não paga.', `Na venda, volta ${dinheiro(P.valorDeVenda(quer.preco))}.`]} pronto="já trabalha para você." comprar={() => C.viver((x) => P.comprarNegocio(x, quer.id), '')} fechar={() => setQuer(null)} />}
      <p>{total ? <>Seus negócios rendem até <b>{dinheiro(total)}</b> por jogo.</> : 'O dinheiro trabalha enquanto você treina.'} Casa sua em que você não mora também vira aluguel.</p>
      <ul className="bens">{NEGOCIOS.map((q) => { const n = P.quantos(c, q.id), cheio = n >= q.max; return (
        <li key={q.id} className={n ? 'usa' : ''}><Quadro tipo="negocio" n={q.id} /><div><b>{q.nome}</b><small>{q.frase}</small><p>Rende {dinheiro(q.rende)} por jogo{q.torcida ? '. A torcida adora' : ''}</p><p>Você tem {n} de {q.max}</p></div>
          <span className="dois-botoes"><button disabled={cheio || c.dinheiro < q.preco} onClick={() => setQuer(q)}>{cheio ? 'Completo' : dinheiro(q.preco)}</button>
            {n > 0 && <button className="vender" onClick={() => { if (vende !== q.id) { setVende(q.id); return; } setVende(''); C.viver((x) => P.venderNegocio(x, q.id), ''); }}>{vende === q.id ? `Confirmar: ${dinheiro(P.valorDeVenda(q.preco))}` : 'Vender'}</button>}</span></li>); })}</ul>
    </>
  );
}

export function Investir() {
  const c = useMinha(), p = c.patrimonio, [mexe, setMexe] = useState<{ k: Aplicacao; poe: boolean } | null>(null), [opera, setOpera] = useState(false), caixa = Math.floor(c.dinheiro), novo = c.idade < TRADER.idade;
  const falta = (k: Aplicacao) => Math.max(1, APLICACOES[k].minimo - p.aplicado[k]);
  return (
    <>
      {mexe && (mexe.poe
        ? <Movimento titulo={`Aplicar: ${APLICACOES[mexe.k].nome}`} acao="Aplicar" de="Fica na conta" para="Total aplicado" tem={p.aplicado[mexe.k]} min={falta(mexe.k)} max={caixa} fazer={(v) => C.viver((x) => P.aplicar(x, mexe.k, v), '')} fechar={() => setMexe(null)} />
        : <Movimento titulo={`Resgatar: ${APLICACOES[mexe.k].nome}`} acao="Resgatar" de="Continua aplicado" para="Total na conta" tem={c.dinheiro} min={1} max={p.aplicado[mexe.k]} fazer={(v) => C.viver((x) => P.aplicar(x, mexe.k, -v), '')} fechar={() => setMexe(null)} />)}
      {opera && <Trader fechar={() => setOpera(false)} />}
      <p>Rende a cada jogo. Você resgata quando quiser. Na conta: <b>{dinheiro(c.dinheiro)}</b></p>
      <ul className="bens aplicacoes">
        <li><Quadro tipo="aplica" n="trader" />
          <div><b>Trader</b><small>Compre uma moeda, siga o gráfico e escolha a hora de vender.</small><p>O mais arriscado: pode dobrar, cair pela metade ou virar pó em segundos.</p></div>
          <div className="mexer uma"><button disabled={novo} onClick={() => setOpera(true)}>{novo ? `A partir dos ${TRADER.idade} anos` : 'Abrir o Trader'}</button></div></li>
        {(Object.keys(APLICACOES) as Aplicacao[]).map((k) => { const q = APLICACOES[k], tem = p.aplicado[k], foi = p.ultimo[k]; return (
        <li key={k} className={tem ? 'usa' : ''}><Quadro tipo="aplica" n={k} />
          <div><b>{q.nome}</b><small>{q.frase}</small><p>Média de {pc(q.media)} por jogo. Mínimo: {dinheiro(q.minimo)}</p>
            <p className="saldo">Aplicado: <b>{dinheiro(tem)}</b>{tem > 0 && foi !== 0 && <em className={foi > 0 ? 'mais' : 'menos'}>{foi > 0 ? '+' : '−'} {dinheiro(Math.abs(foi))}</em>}</p></div>
          <div className="mexer"><button aria-label={`Aplicar: ${q.nome}`} disabled={caixa < falta(k)} onClick={() => setMexe({ k, poe: true })}>Aplicar</button><button aria-label={`Resgatar: ${q.nome}`} className="resgata" disabled={!tem} onClick={() => setMexe({ k, poe: false })}>Resgatar</button></div></li>); })}</ul>
    </>
  );
}

const CARA: Record<Funcao, { a: Partial<Aparencia>; pele: number; passeio: string }> = {
  nutri: { a: { corte: 'cacheado', cor: 1 }, pele: 2, passeio: '#57b26a' }, personal: { a: { corte: 'careca', barba: 'cavanhaque' }, pele: 4, passeio: '#ff5a36' },
  empresario: { a: { corte: 'lado', cor: 0 }, pele: 0, passeio: '#3a4152' }, assessor: { a: { corte: 'topete', cor: 2, barba: 'rala' }, pele: 1, passeio: '#8d5bd1' },
};
export function EquipeParticular() {
  const c = useMinha();
  return (
    <>
      <p>Gente que trabalha só para você e recebe a cada jogo, junto do seu salário. Dispense quando quiser.</p>
      <ul className="bens gente">{(Object.keys(EQUIPE) as Funcao[]).map((k) => { const q = EQUIPE[k], tem = P.temNaEquipe(c, k), r = CARA[k]; return (
        <li key={k} className={tem ? 'usa' : ''}><Busto pele={r.pele} a={{ ...APARENCIA, ...r.a }} passeio={r.passeio} /><div><b>{q.nome}</b><small>{q.frase}</small><p>{q.efeito}</p><p>{dinheiro(P.custoDe(c, k))} por jogo</p></div>
          <button aria-label={`${tem ? 'Dispensar' : 'Contratar'} ${q.nome}`} onClick={() => C.viver((x) => P.alternarEquipe(x, k), '')}>{tem ? 'Dispensar' : 'Contratar'}</button></li>); })}</ul>
    </>
  );
}

/** Estilo de vida e namoro. */
/** Estilo de vida no Início: a nota e um toque para a vida inteira. */
export function CartaoVida({ c }: { c: Carreira }) {
  const e = P.estiloDeVida(c);
  return <button className="cartao-vida" onClick={() => C.irAba('vida')} aria-label={`Minha vida: ${P.nivelDeVida(e)}, ${e} de 100`}><Icone nome="casa" /><span>{P.nivelDeVida(e)}</span><em>{e}</em><i><s style={{ width: `${e}%`, background: corDe(e) }} /></i></button>;
}
/** Minha vida: a foto, o estilo de vida e o namoro. */
export function VidaPessoal() {
  const c = useMinha(), recado = C.useCarreira((s) => s.recado), e = P.estiloDeVida(c), prox = P.NIVEIS_VIDA.find(([n]) => n > e), n = c.namoro, [fim, setFim] = useState(false), [nome, setNome] = useState<string | null>(null), pode = P.podeSair(c), custo = P.custoSair(c);
  const trava = c.semana.feitas.includes('sair') ? 'Vocês já saíram nesta semana.' : c.dinheiro < custo ? `Sair custa ${dinheiro(custo)}.` : pode ? '' : c.energia < P.NAMORO.cansa + 10 ? 'Sem energia para sair.' : 'A semana está cheia. Fica para depois do jogo.';
  const conhecer = (quem: P.Namoro['quem']) => { const antes = C.atual()!; C.viver((x) => P.sair(x, quem), ''); const d = C.atual()!; if (d !== antes) C.avisar_(d.namoro ? `Você conheceu ${d.namoro.nome}. Já têm outro encontro marcado!` : 'Boa conversa, mas não rolou. Tente de novo na outra semana.'); };
  return (
    <>
      <button className="abre-visual" onClick={() => C.irAba('visual')} aria-label="Mudar visual"><Foto c={c} /><b>Mudar visual</b></button>
      <section className="estilo"><div className="semana-topo"><h2>{P.nivelDeVida(e)}</h2><strong>{e}<small>de 100</small></strong></div>
        <div className="degraus" role="img" aria-label={`Estilo de vida: ${e} de 100`}><i><s style={{ width: `${e}%`, background: corDe(e) }} /></i>{P.NIVEIS_VIDA.slice(1).map(([n]) => <u key={n} style={{ left: `${n}%` }} className={e >= n ? 'feito' : ''} />)}</div>
        <p>{prox ? <>Faltam <b>{prox[0] - e}</b> para “{prox[1]}”. Melhore um destes:</> : e < 100 ? <>Faltam <b>{100 - e}</b> para a nota máxima. Casa, carro, luxo, folga e acessórios contam.</> : 'Não dá para viver melhor do que isso.'}</p>
        <div className="moradas">{([['casa', 'casa', 'Moradia', CASAS[c.casa]!.nome], ['carro', 'carro', 'Carro', CARROS[c.carro]!.nome], ['luxo', 'estrela', 'Luxo', c.usa.length ? `${c.usa.length} em uso` : 'Nada em uso'], ['praia', 'parada', 'Folga', c.patrimonio.veraneios.length ? VERANEIOS[Math.max(...c.patrimonio.veraneios)]!.nome : 'Nenhum lugar']] as const).map(([k, icone, nome, tem]) => { const f = faltaAbrir(c, k); return (
          <button key={k} disabled={f > 0} onClick={() => C.irAba('loja', k)}><Icone nome={icone} /><span><small>{nome}</small><b>{f ? `Abre em ${f} ${f === 1 ? 'jogo' : 'jogos'}` : tem}</b></span></button>); })}</div>
        <h3>O que isso rende</h3>
        <dl><div><dt>Marcas pagam a mais</dt><dd>+{Math.round((P.bonusMarca(c) - 1) * 100)}%</dd></div><div><dt>Cachê de evento</dt><dd>+{Math.round(e * 0.3)}%</dd></div><div><dt>Tudo o que é seu</dt><dd>{dinheiro(P.fortuna(c))}</dd></div></dl>
        {P.ostenta(c) && <p className="menos-texto">Vida boa e bola murcha: a torcida está cobrando. Um gol ou um passe para gol resolve.</p>}</section>
      <section className="namoro"><h2>{n ? (n.casados ? `Com ${n.nome}, para a vida toda` : `Com ${n.nome}`) : 'Namoro'}</h2>
        {recado && <p className="recado" role="status">{recado}</p>}
        {c.idade < 18 ? <p>Namoro só a partir dos 18 anos. Você tem {c.idade}.</p> : n ? <>
          <div className="casal"><svg viewBox="8 -8 84 88" aria-hidden="true"><Par quem={n.quem} /></svg><div><Barra rotulo="Afeto" v={n.afeto} baixo={P.NAMORO.bem / 2} /><p>{n.afeto >= P.NAMORO.bem ? `Vocês estão bem: +${n.casados ? P.NAMORO.energiaCasado : P.NAMORO.energia} de energia depois de cada jogo, e cabeça fria: o time sente menos os seus erros.` : `Com ${P.NAMORO.bem}% de afeto, você descansa melhor.`} Semana sem encontro esfria.</p></div></div>
          {nome === null ? <button className="texto" onClick={() => setNome(n.nome)}>Mudar o nome</button>
            : <form className="muda-nome" onSubmit={(ev) => { ev.preventDefault(); if (nome.trim().length < 2) return; C.viver((x) => P.nomePar(x, nome), ''); setNome(null); }}><input aria-label="Nome do par" value={nome} maxLength={16} autoFocus autoComplete="off" onChange={(ev) => setNome(ev.target.value)} /><button className="secundario" disabled={nome.trim().length < 2}>Salvar</button></form>}
          <button className="principal" disabled={!pode} onClick={() => C.viver((x) => P.sair(x, n.quem), `Noite boa com ${n.nome}.`)}>Sair com {n.nome}, {dinheiro(custo)}</button>
          {trava && <p>{trava}</p>}
          {!n.casados && (P.podeCasar(c) ? <button className="secundario" disabled={c.dinheiro < P.custoCasamento(c)} onClick={() => C.viver(P.casar, `${n.nome} disse sim! O elenco inteiro foi à festa.`)}>Pedir em casamento, {dinheiro(P.custoCasamento(c))}</button> : <p>Casamento: {P.NAMORO.casar}% de afeto e {P.NAMORO.jogosCasar} jogos juntos. Já são {n.jogos}.</p>)}
          <button className="texto" onClick={() => { if (!fim) { setFim(true); return; } setFim(false); C.viver(P.terminar, 'Cada um para o seu lado.'); }}>{fim ? 'Tem certeza? Toque para terminar' : 'Terminar'}</button></>
          : <><p>Sair custa {dinheiro(custo)}, um pouco de energia e um espaço da semana. Chance de dar certo: <b>{Math.round(P.chanceDeConhecer(c) * 100)}%</b>. Estilo de vida e fama ajudam.</p>
            {trava && <p>{trava}</p>}
            <div className="grupo dois"><button disabled={!pode} onClick={() => conhecer('namorada')}><b>Procurar namorada</b></button><button disabled={!pode} onClick={() => conhecer('namorado')}><b>Procurar namorado</b></button></div></>}</section>
      <button className="secundario" onClick={() => C.irAba('semana')}>Ver sua semana</button>
    </>
  );
}
