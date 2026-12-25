/** Tela da festa do título: a cena 3D fica atrás, aqui vão a manchete e o cartão final. */
import type { Conquistou } from '../core/carreira';
import { NOME_T, type TipoTorneio } from '../core/torneio';
import { clubeBase } from '../data/clubes';
import { PAISES } from '../data/europa';
import type { Titulo } from '../scene/festa';
import * as C from './carreira';
import { Escudo } from './Escudo';
import { useLoja } from './loja';

const FORMA: Record<TipoTorneio, Titulo['forma']> = { copa: 'globo', america: 'vaso', clubes: 'torre' };
export const nomeTitulo = (q: Conquistou): string => (q.comp === 'torneio' ? NOME_T[q.torneio!] : q.comp === 'liga' ? PAISES[q.pais].ligas[q.div as 'A'] ?? `Série ${q.div}` : q.comp === 'copa' ? PAISES[q.pais].copa : q.comp === 'liberta' ? 'Libertadores' : q.comp === 'champions' ? 'Champions' : 'Mundial');
export function tacaDe(q: Conquistou): Titulo {
  const forma = q.comp === 'torneio' ? FORMA[q.torneio!] : q.comp === 'liga' ? 'orelhas' : q.comp === 'mundial' ? 'globo' : q.comp === 'copa' ? 'torre' : 'vaso';
  return { forma, metal: q.comp === 'champions' || q.comp === 'liberta' || q.torneio === 'america' || (q.comp === 'liga' && q.div !== 'A') ? 'prata' : 'ouro', texto: nomeTitulo(q) };
}
const n = (v: number, um: string, muitos: string) => `${v} ${v === 1 ? um : muitos}`;

export function TelaTaca() {
  const c = useLoja((s) => s.salvo.carreira), cena = C.useCarreira((s) => s.festa), r = c?.posJogo, q = r?.campeao;
  if (!c || !r || !q) return null;
  const time = clubeBase(r.time ?? c.clube), nome = nomeTitulo(q), fez = [q.gols ? n(q.gols, 'gol', 'gols') : '', q.comp !== 'liga' && q.assist ? n(q.assist, 'assistência', 'assistências') : ''].filter(Boolean).join(' e ');
  return (
    <div className={`taca cena-${cena}`} role="dialog" aria-label={`${time.nome}, campeão: ${nome}`} style={{ '--c1': time.c1, '--c2': time.c2 } as React.CSSProperties}>
      {cena > 1 && <i key={cena} className="corte" aria-hidden="true" />}
      {cena === 1 && <div className="e-campeao" role="status"><strong>É campeão!</strong><span>{nome}</span></div>}
      {(cena === 2 || cena === 3) && <p key={cena} className="legenda-festa">{cena === 2 ? <><b>{c.nome}</b> nos braços do time</> : <b>Volta olímpica</b>}</p>}
      {cena < 4 ? <button className="pular-festa" onClick={C.pularFesta}>Pular</button> : (
        <div className="cartao-taca">
          <div><Escudo id={time.id} tam={64} /><p><strong>{time.nome} campeão</strong><span>{nome}</span></p></div>
          {!r.ausente && fez && <p className="feito-taca"><b>{c.nome}:</b> {fez} {q.campanha ? 'na campanha' : 'na final'}</p>}
          <button className="principal" onClick={C.sairDaFesta}>Continuar</button>
        </div>
      )}
    </div>
  );
}
