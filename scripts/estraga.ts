/** Tira ou estraga um campo do save por vez: ou o jogo recusa, ou a carreira que abre funciona. Uso: npx tsx scripts/estraga.ts [seed] */
import { avisos } from '../src/core/avisos';
import * as K from '../src/core/carreira';
import { bagunca, conferirCarreira } from './bagunca';

/** Os caminhos de um a três níveis, sem repetir item de lista. */
function caminhos(x: unknown, ate = 3): string[][] {
  if (!ate || !x || typeof x !== 'object') return [];
  return (Array.isArray(x) ? (x.length ? ['0'] : []) : Object.keys(x)).flatMap((k) => [[k], ...caminhos((x as Record<string, unknown>)[k], ate - 1).map((c) => [k, ...c])]);
}
export function estragar(seed: number): string[] {
  const guardadas: K.Carreira[] = [], tipos = new Set<string>();
  bagunca(seed, 5, 40, (c) => { const t = [!!c.partida, !!c.posJogo, !!c.janela, !!c.dilema, !!c.torneio, !!c.playoff, !!c.namoro].join(); if (!tipos.has(t) && guardadas.length < 6) { tipos.add(t); guardadas.push(structuredClone(c)); } });
  const l = new Map<string, string>(), vistos = new Set<string>();
  for (const c of guardadas) for (const cam of caminhos(c)) for (const [como, valor] of [['sem', undefined], ['nulo em', null]] as const) {
    const nome = `${como} ${cam.join('.')}`; if (l.has(nome) || (vistos.has(nome) && /^(clubes|fora|resto|copa|liberta|champions|ficha|progresso|aparencia)$/.test(cam[0]!))) continue; vistos.add(nome);
    // Copia só o caminho até o campo: o núcleo não mexe no que recebe.
    const copia = (v: unknown) => (Array.isArray(v) ? [...v] : { ...(v as object) }) as Record<string, unknown>, x = copia(c); let o = x; for (const k of cam.slice(0, -1)) o = o[k] = copia(o[k]);
    if (valor === undefined) delete o[cam.at(-1)!]; else { if (o[cam.at(-1)!] === null) continue; o[cam.at(-1)!] = valor; }
    let passo = 'abrir';
    try { const v = K.carreiraValida(x); if (!v) continue; passo = 'conferir'; const e = conferirCarreira(v, false); if (e.length) { l.set(nome, e[0]!); continue; } passo = 'avisos'; avisos(v); passo = 'jogar'; if (!v.partida && !v.aposentado) K.comecarPartida({ ...v, posJogo: null, fimTemporada: null, janela: null, dilema: null }); }
    catch (e) { l.set(nome, `${passo}: ${(e as Error).message}`); }
  }
  return [...l].map(([k, v]) => `${k} -> ${v}`);
}
if (process.argv[1]?.replace(/\\/g, '/').endsWith('scripts/estraga.ts')) { const l = estragar(Number(process.argv[2] ?? 1)); console.log(l.join('\n')); console.log(`${l.length} campos com problema`); if (l.length) process.exitCode = 1; }
