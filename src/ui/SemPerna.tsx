/** Porteiro do jogo: com pouca energia, ele para aqui, entende por quê e escolhe. */
import { useEffect, useRef } from 'react';
import * as K from '../core/carreira';
import * as V from '../core/vida';
import { REMEDIOS, type Remedio } from '../data/vida';
import { dinheiro } from '../data/textos';
import { Barra } from './Barras';
import * as C from './carreira';

export function SemPerna({ c, fechar }: { c: K.Carreira; fechar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null), min = V.VIDA.bancoEnergia, hoje = K.energiaHoje(c), pronto = hoje >= min, gastou = c.semana.treinos.length + c.semana.feitas.length > 0;
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} className="compra sem-perna" aria-labelledby="sem-perna-titulo" onClose={fechar}>
      <h2 id="sem-perna-titulo">{pronto ? 'Agora sim!' : 'Sem perna para ser titular'}</h2>
      <Barra v={hoje} baixo={min} rotulo="Sua energia no jogo" />
      {pronto ? <p>Você recuperou a perna e começa jogando.</p>
        : <p>O técnico só escala quem tem <b>{min}% de energia</b>. Assim você fica no banco, entra aos {V.VIDA.entraAos} minutos e recebe meio salário.</p>}
      {!pronto && <><div className="remedios">{(Object.keys(REMEDIOS) as Remedio[]).map((id) => { const r = REMEDIOS[id], usado = c.semana.remedios.includes(id); return (
        <button key={id} disabled={usado || c.dinheiro < r.preco} onClick={() => C.viver((x) => V.tomar(x, id), '')}><b>{r.nome} +{r.energia}%</b><small>{usado ? 'Já usou nesta semana' : c.dinheiro < r.preco ? `Custa ${dinheiro(r.preco)}, falta dinheiro` : dinheiro(r.preco)}</small></button>); })}</div>
        <p className="menos-texto">{gastou ? 'Na próxima semana, treine menos ou deixe espaços livres: eles viram descanso.' : 'No jogo, o ritmo Poupar gasta menos e deixa mais perna para a semana seguinte.'}</p></>}
      {pronto ? <button className="principal" onClick={C.jogar}>Jogar</button>
        : <><button className="principal" onClick={() => C.irAba('loja', 'performance')}>Ver outros itens</button><button className="texto" onClick={C.jogar}>Começar no banco mesmo assim</button></>}
      <button className="texto" onClick={() => ref.current?.close()}>Voltar</button>
    </dialog>
  );
}
