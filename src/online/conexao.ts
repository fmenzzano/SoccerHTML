import type { RealtimeChannel, RealtimeClient } from '@supabase/realtime-js';
import { ONLINE } from '../config/online';

/** Um canal entre celulares. Quem usa não sabe se a conexão caiu e voltou: só recebe `estado`. */
export interface Canal { enviar(evento: string, dados: object): void; /** Aparecer na lista de quem está online; null some dela. */ marcar(dados: object | null): void; fechar(): void }
export interface Ouvinte { receber(evento: string, dados: unknown): void; presentes?(lista: unknown[]): void; estado(ligado: boolean): void }

/** Nos testes de navegador, quem leva o recado é o próprio teste. */
type Ponte = (nome: string, o: Ouvinte) => Canal;
const ponte = () => (window as unknown as { __ponte?: Ponte }).__ponte;

let biblioteca: Promise<typeof import('@supabase/realtime-js')> | null = null;
export function abrirCanal(nome: string, o: Ouvinte): Canal { return ponte()?.(nome, o) ?? supabase(nome, o); }

function supabase(nome: string, o: Ouvinte): Canal {
  let cliente: RealtimeClient | null = null, canal: RealtimeChannel | null = null, marca: object | null = null;
  let fechado = false, ligado = false, volta: ReturnType<typeof setTimeout> | undefined, geracao = 0, escondeu = 0;
  const derrubar = () => { geracao++; const c = cliente; cliente = null; canal = null; if (c) { void c.removeAllChannels(); void c.disconnect(); } };
  const caiu = () => { if (ligado) { ligado = false; o.estado(false); } clearTimeout(volta); if (!fechado) volta = setTimeout(() => void ligar(), 1500); };
  const ligar = async () => {
    clearTimeout(volta); derrubar();
    const g = geracao;
    try {
      biblioteca ??= import('@supabase/realtime-js');
      const { RealtimeClient } = await biblioteca;
      if (fechado || g !== geracao) return;
      cliente = new RealtimeClient(`${ONLINE.url.replace('http', 'ws')}/realtime/v1`, { params: { apikey: ONLINE.chave } });
      const c = canal = cliente.channel(nome, { config: { broadcast: { self: false } } });
      c.on('broadcast', { event: '*' }, (m) => { if (g === geracao) o.receber(m.event, m.payload); });
      if (o.presentes) c.on('presence', { event: 'sync' }, () => { if (g === geracao) o.presentes!(Object.values(c.presenceState()).flat()); });
      c.subscribe((s) => {
        if (fechado || g !== geracao) return;
        if (s !== 'SUBSCRIBED') { caiu(); return; }
        ligado = true;
        if (marca) void c.track(marca);
        o.estado(true);
      });
    } catch { biblioteca = null; if (g === geracao) caiu(); }
  };
  // O celular corta a conexão de quem foi ao WhatsApp e nem sempre avisa: na volta, liga de novo.
  const aba = () => { if (document.hidden) escondeu = Date.now(); else if (!ligado || Date.now() - escondeu > 4000) void ligar(); };
  const rede = () => void ligar();
  const semRede = () => { if (ligado) { ligado = false; o.estado(false); } };
  document.addEventListener('visibilitychange', aba); window.addEventListener('online', rede); window.addEventListener('offline', semRede);
  void ligar();
  return {
    enviar: (event, payload) => { if (ligado && canal) void canal.send({ type: 'broadcast', event, payload }); },
    marcar: (d) => { marca = d; if (ligado && canal) void (d ? canal.track(d) : canal.untrack()); },
    // O último recado ainda precisa sair antes de desligar.
    fechar: () => { fechado = true; clearTimeout(volta); document.removeEventListener('visibilitychange', aba); window.removeEventListener('online', rede); window.removeEventListener('offline', semRede); setTimeout(derrubar, 400); },
  };
}

let pulsou = false;
/** O plano grátis desliga projeto com o banco parado por 7 dias. */
export function pulsar(): void {
  if (pulsou || ponte()) return;
  pulsou = true;
  void fetch(`${ONLINE.url}/rest/v1/pulso?select=id`, { headers: { apikey: ONLINE.chave } }).catch(() => { pulsou = false; });
}
