import { useEffect, useRef, useState, type ReactNode } from 'react';
import { dinheiro } from '../data/textos';

/** Pergunta antes de gastar e confirma depois. Fica por cima de tudo, no `dialog` do navegador. */
export function Compra({ nome, preco, saldo, foto, linhas, pronto, comprar, fechar }: { nome: string; preco: number; saldo: number; foto: ReactNode; linhas: string[]; pronto: string; comprar: () => void; fechar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null), [feito, setFeito] = useState(false);
  // O saldo muda ao pagar; a conta mostrada é a de antes.
  const [antes] = useState(saldo);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} className="compra" aria-labelledby="compra-titulo" onClose={fechar}>
      {foto}
      <h2 id="compra-titulo">{feito ? 'Compra feita!' : `Comprar ${nome}?`}</h2>
      {feito ? <p>{nome} {pronto}</p> : <ul>{linhas.map((l) => <li key={l}>{l}</li>)}</ul>}
      <dl><div><dt>Preço</dt><dd>{dinheiro(preco)}</dd></div>{antes < preco ? <div><dt>Você tem</dt><dd>{dinheiro(antes)}</dd></div> : <div><dt>{feito ? 'Sobrou na conta' : 'Sobra na conta'}</dt><dd>{dinheiro(antes - preco)}</dd></div>}</dl>
      {feito ? <button className="principal" onClick={() => ref.current?.close()}>Fechar</button> : <>
        <button className="principal" disabled={antes < preco} onClick={() => { comprar(); setFeito(true); }}>{antes < preco ? `Faltam ${dinheiro(preco - antes)}` : `Comprar por ${dinheiro(preco)}`}</button>
        <button className="texto" onClick={() => ref.current?.close()}>Agora não</button></>}
    </dialog>
  );
}
