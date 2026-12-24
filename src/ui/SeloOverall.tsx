import { maisOverall, media, type Carreira } from '../core/carreira';
import * as C from './carreira';

/** Overall, com o que chuteira e itens somam por cima. */
export function SeloOverall({ c }: { c: Carreira }) {
  const mais = maisOverall(c), o = media(c.ficha);
  return <button className="selo-overall" onClick={() => C.explicarOverall()} aria-label={`Overall ${o}${mais > 0 ? `, mais ${mais} dos itens` : ''}`}>Overall <b>{o}{mais > 0 && <sup>+{mais}</sup>}</b></button>;
}
