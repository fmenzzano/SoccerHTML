import { NUVEM } from '../config/nuvem';
import { carreiraValida, type Carreira } from '../core/carreira';

interface Sessao { token: string; renovar: string; vence: number; id: string }
const CHAVE = 'camisa10-sessao';
/** Os testes de navegador apontam para um servidor de mentira. */
const conf = () => (window as unknown as { __nuvem?: typeof NUVEM }).__nuvem ?? NUVEM;
export const temNuvem = () => !!conf().url && !!conf().chave;

const lerSessao = (): Sessao | null => { try { return JSON.parse(localStorage.getItem(CHAVE) ?? 'null') as Sessao | null; } catch { return null; } };
const porSessao = (s: Sessao | null) => { try { if (s) localStorage.setItem(CHAVE, JSON.stringify(s)); else localStorage.removeItem(CHAVE); } catch { /* sem armazenamento */ } };
export const entrou = () => temNuvem() && !!lerSessao();
export const sairDaConta = () => porSessao(null);

async function pedir(caminho: string, o: { method?: string; corpo?: unknown; token?: string; extra?: Record<string, string> } = {}): Promise<unknown> {
  const { url, chave } = conf();
  const r = await fetch(url + caminho, {
    method: o.method ?? 'POST',
    headers: { apikey: chave, Authorization: `Bearer ${o.token ?? chave}`, 'Content-Type': 'application/json', ...o.extra },
    ...(o.corpo === undefined ? {} : { body: JSON.stringify(o.corpo) }),
    signal: AbortSignal.timeout(12_000),
  });
  if (!r.ok) throw new Error(String(r.status));
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}
function guardar(x: unknown): Sessao {
  const s = x as { access_token: string; refresh_token: string; expires_in: number; user: { id: string } };
  const n = { token: s.access_token, renovar: s.refresh_token, vence: Date.now() + (s.expires_in - 60) * 1000, id: s.user.id };
  porSessao(n);
  return n;
}

export const pedirCodigo = (email: string) => pedir('/auth/v1/otp', { corpo: { email, create_user: true } });
export async function confirmarCodigo(email: string, token: string): Promise<void> { guardar(await pedir('/auth/v1/verify', { corpo: { type: 'email', email, token } })); }

/** Prende o nome do online à conta. Devolve o nome que vale para esta conta. */
export async function vincularNome(segredo: string): Promise<string | null> {
  const s = await sessao(), x = s ? await pedir('/rest/v1/rpc/vincular_nome', { token: s.token, corpo: { p_segredo: segredo } }) : null;
  return typeof x === 'string' && x ? x : null;
}

async function sessao(): Promise<Sessao | null> {
  const s = lerSessao();
  if (!s || s.vence > Date.now()) return s;
  try { return guardar(await pedir('/auth/v1/token?grant_type=refresh_token', { corpo: { refresh_token: s.renovar } })); } catch (e) {
    if (/^4/.test((e as Error).message)) porSessao(null); // sessão vencida; queda de rede mantém
    return null;
  }
}

export async function baixar(): Promise<{ carreira: Carreira; mudou: number } | null> {
  const s = await sessao();
  if (!s) return null;
  const l = (await pedir('/rest/v1/saves?select=carreira,mudou', { method: 'GET', token: s.token })) as { carreira: unknown; mudou: number }[];
  const c = carreiraValida(l[0]?.carreira);
  return c ? { carreira: c, mudou: Number(l[0]!.mudou) } : null;
}

let espera: ReturnType<typeof setTimeout> | undefined;
/** Junta as gravações e manda só a última. Sem rede, a próxima gravação tenta de novo. */
export function enviar(carreira: Carreira | null, mudou: number): void {
  if (!entrou() || !carreira) return;
  clearTimeout(espera);
  espera = setTimeout(() => void enviarJa(carreira, mudou).catch(() => undefined), 2500);
}
export async function enviarJa(carreira: Carreira, mudou: number): Promise<void> {
  const s = await sessao();
  if (s) await pedir('/rest/v1/saves?on_conflict=user_id', { token: s.token, corpo: { user_id: s.id, carreira, mudou }, extra: { Prefer: 'resolution=merge-duplicates,return=minimal' } });
}
