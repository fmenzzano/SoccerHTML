import { DRIBLES, NOMES_DRIBLE, sabe } from '../core/drible';
import type { Atributos } from '../core/tipos';

/** Os dribles, como se faz cada um e o nível que falta para os outros. */
export function Repertorio({ a }: { a: Atributos }) {
  return <ul className="repertorio">{NOMES_DRIBLE.map((n) => { const d = DRIBLES[n], tem = sabe(a, n); return (
    <li key={n} className={tem ? '' : 'falta'}><b>{d.nome}</b>{tem ? <span>{d.gesto}</span> : <em>Drible {d.nivel}</em>}<small>{d.efeito}</small></li>
  ); })}</ul>;
}
