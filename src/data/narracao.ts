import type { Resultado, Situacao, TipoCenario } from '../core/tipos';
import { Rng } from '../core/rng';

const GOL = ['GOOOL!', 'TÁ LÁ!', 'É REDE!', 'GUARDOU!'];
const SUB_GOL = ['Bateu consciente, sem chance.', 'Tirou do goleiro com categoria.', 'Olhou, escolheu e guardou.', 'Finalização de quem sabe.'];
const DEFESA = ['DEFENDEU!', 'PEGOU!', 'SEGUROU!'];

export function narrar(r: Resultado, s: Situacao): { titulo: string; sub: string } {
  const rng = new Rng(s.seed + 5);
  const tem = (d: Resultado['destaques'][number]) => r.destaques.includes(d);
  if (r.gol) {
    if (tem('cobertura')) return { titulo: 'QUE CAVADA!', sub: 'O goleiro só olhou a bola passar.' };
    if (tem('falta') && tem('angulo')) return { titulo: 'GOLAÇO!', sub: 'De falta, onde a coruja dorme.' };
    if (tem('falta')) return { titulo: 'GOL DE FALTA!', sub: 'A barreira pulou e não adiantou.' };
    if (tem('angulo')) return { titulo: 'NO ÂNGULO!', sub: 'Tirou a teia de aranha.' };
    if (tem('frango')) return { titulo: 'FRANGO!', sub: 'Passou por baixo da mão. Vale igual.' };
    if (tem('trave')) return { titulo: 'TRAVE E REDE!', sub: 'Beijou o poste e entrou.' };
    if (tem('rebote')) return { titulo: 'NO REBOTE!', sub: 'Quem acredita sempre alcança.' };
    if (tem('bomba')) return { titulo: 'QUE BOMBA!', sub: `${r.velocidadeKmh} km/h. Ninguém viu a bola.` };
    if (tem('curva')) return { titulo: 'QUE CURVA!', sub: 'A bola fez a volta no goleiro.' };
    return { titulo: rng.escolher(GOL), sub: rng.escolher(SUB_GOL) };
  }
  switch (r.desfecho) {
    case 'trave': return { titulo: 'NA TRAVE!', sub: r.causa };
    case 'fora': return { titulo: 'PRA FORA!', sub: r.causa };
    case 'bloqueio': return { titulo: 'TRAVADO!', sub: r.causa };
    case 'recebido': if (s.meio) return s.tipo === 'drible' ? { titulo: 'PASSOU!', sub: 'O marcador ficou para trás e o time sobe.' } : { titulo: 'BOA BOLA!', sub: 'O time parte para o ataque.' };
      return { titulo: 'BOM PASSE!', sub: 'Chegou no pé.' };
    case 'interceptado': return { titulo: 'INTERCEPTADO!', sub: r.causa };
    case 'impedido': return { titulo: 'IMPEDIDO!', sub: r.causa };
    case 'desarme': return { titulo: 'PERDEU A BOLA!', sub: r.causa };
    case 'espalmada': return { titulo: 'ESPALMOU!', sub: r.causa };
    default: return { titulo: rng.escolher(DEFESA), sub: r.causa };
  }
}

/** Nome e instrução do que se vê em campo. */
export const cenario = (s: Situacao) => (s.meio ? (s.tipo === 'drible' ? { nome: 'Drible no meio', como: 'Espere o bote e puxe para o lado da seta' } : { nome: 'Passe no meio', como: 'Arraste até um companheiro livre' }) : CENARIOS[s.tipo]);
export const CENARIOS = {
  parada: { nome: 'Bola parada', como: 'Com calma: escolha o canto e solte o dedo' },
  rolando: { nome: 'Bola rolando', como: 'Arraste quando o anel encostar na bola' },
  falta: { nome: 'Falta', como: 'Chutou? Arraste de lado e ela faz curva' },
  rebote: { nome: 'Rebote', como: 'Bate rápido!' },
  penalti: { nome: 'Pênalti', como: 'Escolha o canto. O goleiro já escolheu o dele' },
  passe: { nome: 'Passe', como: 'Arraste até um companheiro. Anel vermelho: impedido' },
  lancamento: { nome: 'Lançamento', como: 'Mire à frente dele, antes que passe da linha' },
  drible: { nome: 'Drible', como: 'Espere o bote e puxe para o lado da seta' },
} as const satisfies Record<TipoCenario, { nome: string; como: string }>;

export function avaliarDesafio(gols: number): string {
  if (gols >= 9) return 'Camisa 10 de verdade. Pode pedir música.';
  if (gols >= 7) return 'Artilheiro. O goleiro pediu para sair.';
  if (gols >= 5) return 'Titular absoluto. Dá para mais.';
  if (gols >= 3) return 'Tem futuro. Volta e treina o canto.';
  return 'Dia difícil. Todo craque já teve um.';
}
