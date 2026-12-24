/**
 * Projeto Supabase do jogo. A chave "publishable/anon" é pública por natureza: quem protege os dados é o RLS
 * (supabase/migrations). Nunca ponha aqui a chave service_role/secret. Vazio: o jogo roda só no aparelho e esconde o login.
 */
export const NUVEM = { url: '', chave: '' };
