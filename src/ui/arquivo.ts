import { gerarArquivo } from '../save/codigo';
import type { Salvo } from '../save/local';

/** iPhone e Android abrem a folha de compartilhar; no computador o arquivo desce direto. */
export async function salvarArquivo(s: Salvo): Promise<string> {
  const f = gerarArquivo(s);
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) {
    try { await navigator.share({ files: [f] }); return 'Pronto. Guarde esse arquivo: ele é a sua carreira.'; } catch (e) { if ((e as Error).name === 'AbortError') return ''; }
  }
  const a = document.createElement('a'), url = URL.createObjectURL(f);
  a.href = url; a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return `Arquivo salvo: ${f.name}`;
}
