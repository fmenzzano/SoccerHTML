/** O jogo se abre aos poucos: quem começa vê só o que importa para jogar. Conta os jogos da carreira inteira. */
import type { Carreira } from './carreira';

export const ABRE = { casa: 5, carro: 5, luxo: 8, praia: 12, negocios: 12, investir: 12, equipe: 12 } as const;
export type Bloco = keyof typeof ABRE;
export const jogosDaCarreira = (c: Carreira) => Math.max(c.marcas.jogos ?? 0, c.historico.reduce((n, h) => n + h.jogos, 0) + c.temporada.jogos);
/** Jogos que faltam para abrir; 0 quando já abriu. */
export const faltaAbrir = (c: Carreira, k: string) => Math.max(0, (ABRE[k as Bloco] ?? 0) - jogosDaCarreira(c));
/** A próxima parte da loja a abrir. */
export function proximaAbertura(c: Carreira): { falta: number; blocos: Bloco[] } | null {
  const l = (Object.keys(ABRE) as Bloco[]).filter((k) => faltaAbrir(c, k) > 0);
  if (!l.length) return null;
  const falta = Math.min(...l.map((k) => faltaAbrir(c, k)));
  return { falta, blocos: l.filter((k) => faltaAbrir(c, k) === falta) };
}
