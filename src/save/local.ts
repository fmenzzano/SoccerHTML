import { openDB, type IDBPDatabase } from 'idb';
import { APP } from '../config/app';
import { carreiraValida, type Carreira } from '../core/carreira';

export interface Marca { gol: boolean; pontos: number }
export interface Salvo {
  schemaVersion: 1;
  jaJogou: boolean;
  /** Fez ou pulou o tutorial. */
  tutorial: boolean;
  recorde: number;
  recordeGols: number;
  opcoes: { mudo: boolean; reduzir: boolean; maisTempo: boolean };
  /** Desafio em andamento: a seed refaz os dez lances. */
  desafio: { seed: number; marcas: Marca[] } | null;
  carreira: Carreira | null;
  /** Quando mudou pela última vez, em ms. Decide entre aparelho e nuvem. */
  mudou: number;
}

export function salvoInicial(reduzir = false): Salvo {
  return { schemaVersion: 1, jaJogou: false, tutorial: false, recorde: 0, recordeGols: 0, opcoes: { mudo: false, reduzir, maisTempo: false }, desafio: null, carreira: null, mudou: 0 };
}

/** Carreira que não abre não leva junto os recordes e as opções. */
function abrirCarreira(x: unknown): Salvo['carreira'] { try { return carreiraValida(x); } catch { return null; } }

/** Aceita só o que reconhece; dado estranho volta ao padrão em vez de quebrar. */
export function validar(x: unknown, padrao = salvoInicial()): Salvo {
  if (typeof x !== 'object' || x === null || (x as Salvo).schemaVersion !== 1) return padrao;
  const s = x as Partial<Salvo>;
  const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 0);
  const d = s.desafio;
  const ok = d && typeof d.seed === 'number' && Array.isArray(d.marcas) && d.marcas.length < 10 &&
    d.marcas.every((m) => typeof m?.gol === 'boolean' && typeof m.pontos === 'number');
  return {
    schemaVersion: 1,
    jaJogou: s.jaJogou === true,
    tutorial: s.tutorial === true,
    recorde: num(s.recorde),
    recordeGols: num(s.recordeGols),
    opcoes: { ...padrao.opcoes, ...(s.opcoes ?? {}) },
    desafio: ok ? d : null,
    carreira: abrirCarreira(s.carreira),
    mudou: num(s.mudou),
  };
}

let db: Promise<IDBPDatabase> | null = null;
const abrir = () => (db ??= openDB(APP.slug, 1, { upgrade: (d) => { d.createObjectStore('kv'); } }));

export async function carregar(padrao: Salvo): Promise<Salvo> {
  try {
    const d = await abrir(), cru = await d.get('kv', 'estado') as Partial<Salvo> | undefined, s = validar(cru, padrao);
    if (s.carreira) return s;
    // Não abriu: guarda à parte antes que o próximo passo grave por cima. Uma versão que saiba abrir devolve a carreira.
    if (cru?.carreira) { await d.put('kv', cru.carreira, 'resgate'); return s; }
    const salva = abrirCarreira(await d.get('kv', 'resgate'));
    if (!salva) return s;
    await d.delete('kv', 'resgate');
    return { ...s, carreira: salva, jaJogou: true, tutorial: true };
  } catch {
    return padrao; // aba anônima ou armazenamento bloqueado: joga sem salvar
  }
}

export async function gravar(s: Salvo): Promise<void> {
  try {
    await (await abrir()).put('kv', s, 'estado');
  } catch {
    db = null;
  }
}
