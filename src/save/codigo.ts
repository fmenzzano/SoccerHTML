import { carreiraValida, type Carreira } from '../core/carreira';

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
