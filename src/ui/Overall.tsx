/** O overall em número e barra: um gomo por ponto de atributo. Usado em Evoluir e no fim do treino. */
import type { CSSProperties } from 'react';
import * as K from '../core/carreira';
import * as Tr from '../core/treino';
import { NOME_ATRIBUTO } from '../data/textos';
import { Conta, Cresce } from './Barras';
import { Radar } from './Carta';
import { Icone } from './Icone';
import * as C from './carreira';

const GOMOS = K.ATRIBUTOS.length;
const pontos = (n: number) => (n === 1 ? 'Falta 1 ponto' : `Faltam ${n} pontos`);

/** `novos`: quantos dos cheios acabaram de encher. `parte`: o gomo seguinte, enchendo com o treino de agora. */
function Gomos({ ficha, novos = 0, parte }: { ficha: K.Ficha; novos?: number; parte?: { de: number; para: number } }) {
  const o = Tr.caminhoOverall(ficha), cheios = GOMOS - o.faltam;
  return (
    <div className="gomos" role="img" aria-label={`${pontos(o.faltam)} de atributo para o ${o.hoje + 1}`}>
      {Array.from({ length: GOMOS }, (_, i) => <i key={i}>{i < cheios ? <s className={i >= cheios - novos ? 'novo' : ''} style={{ '--i': i - cheios + novos } as CSSProperties} /> : i === cheios && parte ? <s className="parte" style={{ width: `${parte.para * 100}%`, '--de': `${parte.de * 100}%` } as CSSProperties} /> : null}</i>)}
      <b aria-hidden="true">{o.hoje + 1}</b>
    </div>
  );
}

/** Topo de Evoluir: o radar, o número e a barra até o próximo. A explicação só abre se pedirem. */
export function Overall({ c }: { c: K.Carreira }) {
  const aberto = C.useCarreira((x) => x.explica), o = Tr.caminhoOverall(c.ficha), mais = K.maisOverall(c);
  return (
    <section className="ovr">
      <Radar c={c} />
      <div className="ovr-num"><h2>Overall</h2><b>{o.hoje}</b>{mais > 0 && <p><sup>+{mais}</sup> com chuteira e itens</p>}</div>
      <Gomos ficha={c.ficha} />
      <button className="entenda" aria-expanded={aberto} onClick={() => C.explicarOverall(!aberto)}>Entenda como funciona<Icone nome="seta" /></button>
      {aberto && <div className="como-sobe"><p>É a média dos seus sete atributos. {pontos(o.faltam)} de atributo para encher a barra e chegar a {o.hoje + 1}.</p>
        <ul><li><b>Treinando</b>Cada atributo tem o seu treino, logo abaixo.</li><li><b>Jogando</b>Gol melhora finalização e força. Falta, a curva. Passe, drible e pênalti, o atributo deles.</li><li><b>Com pontos livres</b>Boas notas dão pontos para pôr onde quiser.</li><li><b>Com itens</b>Chuteira e itens de performance somam por cima, no número verde. Os clubes olham só o número grande.</li></ul></div>}
    </section>
  );
}

/** Fim do treino: o atributo enche primeiro e, logo depois, o que isso mexeu no overall. */
export function Rendeu({ c, t: { k, de, para, subiu } }: { c: K.Carreira; t: C.Rendimento }) {
  const era = { ...c.ficha, [k]: c.ficha[k] - subiu }, o0 = Tr.caminhoOverall(era), o = Tr.caminhoOverall(c.ficha), virou = o.hoje > o0.hoje, nome = NOME_ATRIBUTO[k], andou = subiu > 0 || para > de;
  return (
    <>
      <div className="evolucao"><Cresce rotulo={`${nome} ${era[k]}, rumo a ${era[k] + 1}`} de={de * 100} para={subiu ? 100 : para * 100} sufixo="%" /></div>
      <section className={`ovr ovr-treino ${virou ? 'virou' : ''}`}>
        <div className="ovr-num"><h2>Overall</h2><b><Conta de={o0.hoje} ate={o.hoje} ms={500} espera={2100} mostra={(n) => String(Math.round(n))} /></b>{virou && <em>▲ {o.hoje - o0.hoje}</em>}</div>
        <Gomos ficha={c.ficha} novos={virou ? GOMOS - o.faltam : Math.min(subiu, GOMOS - o.faltam)} parte={{ de: subiu ? 0 : de, para }} />
        <p>{virou ? `${nome} chegou a ${c.ficha[k]} e seu overall subiu para ${o.hoje}!` : subiu ? `${nome} chegou a ${c.ficha[k]} e encheu mais um pedaço. ${pontos(o.faltam)} para o ${o.hoje + 1}.` : andou ? `O pedaço claro é este treino: enche quando ${nome} chegar a ${c.ficha[k] + 1}.` : 'Sem acerto, o overall fica onde estava.'}</p>
      </section>
    </>
  );
}
