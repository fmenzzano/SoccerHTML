import { LISTA_PAISES, PAISES, type Pais } from '../data/europa';

/** Escolha de país: na criação do jogador e no mercado. */
export function Paises({ valor, mudar }: { valor: Pais; mudar: (p: Pais) => void }) {
  return <div className="paises" role="group" aria-label="País">{LISTA_PAISES.map((p) => <button type="button" key={p} aria-pressed={p === valor} onClick={() => mudar(p)}>{PAISES[p].nome}</button>)}</div>;
}
