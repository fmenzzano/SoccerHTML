import { ONLINE } from '../config/online';

/** Nome único: quem reservou prova que é o dono com o segredo guardado neste aparelho. */
export type Reserva = 'ok' | 'ocupado' | 'invalido' | 'sem-rede';
export async function reservarNome(nome: string, segredo: string): Promise<Reserva> {
  try {
    const r = await fetch(`${ONLINE.url}/rest/v1/rpc/reservar_nome`, { method: 'POST', headers: { apikey: ONLINE.chave, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_nome: nome, p_segredo: segredo }), signal: AbortSignal.timeout(7000) });
    const x: unknown = r.ok ? await r.json() : null;
    return x === 'ok' || x === 'ocupado' || x === 'invalido' ? x : 'sem-rede';
  } catch { return 'sem-rede'; }
}
