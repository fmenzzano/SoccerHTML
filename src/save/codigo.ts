import { APP } from '../config/app';
import { carreiraValida, type Carreira } from '../core/carreira';
import { validar, type Salvo } from './local';

/** Carreira em texto, para levar a outro aparelho sem conta. */
async function passar(dados: Uint8Array<ArrayBuffer>, t: GenericTransformStream): Promise<Uint8Array<ArrayBuffer>> {
  return new Uint8Array(await new Response(new Blob([dados]).stream().pipeThrough(t as ReadableWritablePair<Uint8Array, Uint8Array>)).arrayBuffer());
}
export async function gerarCodigo(c: Carreira): Promise<string> {
  const z = await passar(new TextEncoder().encode(JSON.stringify(c)), new CompressionStream('deflate-raw'));
  let s = '';
  for (const b of z) s += String.fromCharCode(b);
  return 'C10-' + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export async function lerCodigo(txt: string): Promise<Carreira | null> {
  try {
    const m = /^C10-([\w-]+)$/.exec(txt.replace(/\s/g, ''));
    if (!m || m[1]!.length > 60_000) return null;
    const b = Uint8Array.from(atob(m[1]!.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
    return carreiraValida(JSON.parse(new TextDecoder().decode(await passar(b, new DecompressionStream('deflate-raw')))));
  } catch { return null; }
}

/** O save inteiro em arquivo: carreira, recordes e opções. Fica legível, sem senha: é do jogador. */
const semAcento = (t: string) => t.normalize('NFD').replace(/[^\w ]/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'carreira';
export function gerarArquivo(s: Salvo): File {
  const nome = s.carreira ? `${semAcento(s.carreira.nome)}-ano-${s.carreira.ano}-rodada-${s.carreira.rodada + 1}` : 'recordes';
  return new File([JSON.stringify({ jogo: APP.slug, versao: 1, salvo: { ...s, desafio: null } })], `${APP.slug}-${nome}.json`, { type: 'application/json' });
}
/** Aceita o arquivo do jogo ou um texto com o código. Devolve nulo se não houver carreira dentro. */
export async function lerArquivo(f: Blob): Promise<Salvo | null> {
  if (f.size > 5_000_000) return null;
  const txt = await f.text();
  const c = await lerCodigo(txt);
  if (c) return validar({ schemaVersion: 1, jaJogou: true, tutorial: true, carreira: c });
  try {
    const x = JSON.parse(txt) as { jogo?: unknown; salvo?: unknown };
    if (x.jogo !== APP.slug) return null;
    const s = validar(x.salvo);
    return s.carreira ? s : null;
  } catch { return null; }
}
