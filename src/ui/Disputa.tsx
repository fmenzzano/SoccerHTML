import { useEffect, useMemo, useRef, useState } from 'react';
import { MINHA, decidida, passou, placarPenaltis, situacaoDaChance, vezDe, type Disputa, type Partida } from '../core/partida';
import { artigo, type ClubeBase } from '../data/clubes';
import { fimCobranca, textoLinha } from '../data/textos';
import { som, vibrar } from '../audio/som';
import { Campinho } from './Campinho';
import { Escudo } from './Escudo';
import { PENAL, batedor } from './jogada';

const DIZ = { gol: 'GOL!', defesa: 'DEFENDEU!', cima: 'PRA FORA!', trave: 'NA TRAVE!' } as const;
/** Número da camisa de quem bate; o goleiro nunca bate. */
const camisa = (lado: 0 | 1, n: number) => batedor(lado, n) + 1;
const batidas = (d: Disputa) => d.nos.length + d.eles.length;
/** A disputa como estava depois de `n` cobranças. */
const ate = (d: Disputa, n: number): Disputa => {
  const a = Math.ceil(n / 2), b = Math.floor(n / 2);
  return d.comeca === 'nos' ? { ...d, nos: d.nos.slice(0, a), eles: d.eles.slice(0, b) } : { ...d, eles: d.eles.slice(0, a), nos: d.nos.slice(0, b) };
};

/** O que esta cobrança vale. */
function peso(d: Disputa, quem: 'nos' | 'eles'): string {
  const marca = decidida({ ...d, [quem]: [...d[quem], true] }), erra = decidida({ ...d, [quem]: [...d[quem], false] });
  if (quem === 'nos') return marca ? 'Se marcar, vencemos!' : erra ? 'Se errar, acabou para nós.' : '';
  return marca ? 'Se marcarem, acabou para nós.' : erra ? 'Se errarem, vencemos!' : '';
}
function minhaVez(d: Disputa): string {
  if (d.nos.length > MINHA) return d.nos[MINHA] ? 'Você já bateu e marcou' : 'Você já bateu e perdeu';
  const falta = MINHA * 2 + (d.comeca === 'nos' ? 0 : 1) - batidas(d);
  return falta <= 0 ? 'É a sua vez!' : falta === 1 ? 'A próxima cobrança é a sua' : `Você bate daqui a ${falta} cobranças`;
}

export interface Lado { base: ClubeBase; craque: string }
/** Disputa de pênaltis: cada cobrança é vista no campinho antes de contar no placar. */
export function TelaDisputa({ p, nos, eles, eu, cores, pele, cabelo, vel, rapido, calmo, titulo, velocidade, minuto, abrir, fim, sair }: {
  p: Partida; nos: Lado; eles: Lado; eu: string; cores: [string, string]; pele: number; cabelo: string; vel: number; rapido: boolean; calmo: boolean; titulo: string;
  velocidade: (r: boolean) => void; minuto: () => void; abrir: () => void; fim: React.ReactNode; /** Só no exemplo: na carreira a disputa vai até o fim. */ sair?: () => void;
}) {
  const d = p.disputa!, total = batidas(d), aberta = p.aberta !== null, ritmo = rapido ? 1.9 : 1;
  const [vistas, setVistas] = useState(total), [diz, setDiz] = useState<{ n: number; fim: keyof typeof DIZ; bom: boolean } | null>(null), chegou = useRef(total);
  const v = Math.min(vistas, total), ja = ate(d, v), rolando = v < total, acabou = p.fim && !rolando;
  const resultados = useMemo(() => p.linhas.filter((l) => l.tipo.startsWith('pen') && l.tipo !== 'penaltis' && l.tipo !== 'penMinha'), [p.linhas]);
  useEffect(() => {
    if (!rolando) return;
    const l = resultados[total - 1]!, f = fimCobranca(l.tipo, l.texto), nosso = l.quem !== 'eles';
    const bate = setTimeout(() => som.chute(0.6), (PENAL.bate * 1000) / ritmo);
    const chega = setTimeout(() => {
      setVistas(total); setDiz({ n: total, fim: f, bom: nosso === (f === 'gol') });
      if (f === 'gol' && nosso) { som.gol(); vibrar([40, 40, 80]); } else if (f === 'trave') { som.trave(0.7); som.uuh(); } else if (f === 'defesa') { som.luva(0.7); som.uuh(); } else som.uuh();
    }, (PENAL.chega * 1000) / ritmo);
    return () => { clearTimeout(bate); clearTimeout(chega); };
  }, [rolando, total, ritmo, resultados]);
  useEffect(() => {
    if (rolando || p.fim) return;
    // Antes da primeira os times se juntam no meio; depois, tempo de ver o resultado.
    const t = setTimeout(aberta ? abrir : minuto, (aberta ? 2600 : total === 0 ? 2600 : total === chegou.current ? 1500 : (PENAL.fim - PENAL.chega) * 1000 + 200) / ritmo);
    return () => clearTimeout(t);
  }, [rolando, p.fim, aberta, total, ritmo, abrir, minuto]);
  useEffect(() => { if (acabou) som.apito(); }, [acabou]);

  const sit = useMemo(() => (aberta ? situacaoDaChance(p, vel) : null), [aberta, p, vel]);
  const vez = vezDe(ja), dono = vez === 'nos' ? nos : eles, k = ja[vez].length, sou = vez === 'nos' && k === MINHA;
  const nome = (quem: 'nos' | 'eles', n: number) => (n % 10 === 0 ? (quem === 'nos' ? nos : eles).craque : `Camisa ${camisa(quem === 'nos' ? 0 : 1, n)}`);
  const [gn, ge] = placarPenaltis(ja), casas = Math.max(5, ja.nos.length + (vez === 'nos' && !acabou ? 1 : 0), ja.eles.length + (vez === 'eles' && !acabou ? 1 : 0));
  // Quem joga em casa fica do mesmo lado que no tempo normal.
  const ordem = [[nos.base, ja.nos, gn, 'nos'], [eles.base, ja.eles, ge, 'eles']] as [ClubeBase, boolean[], number, 'nos' | 'eles'][];
  if (!p.mandante) ordem.reverse();
  let vNos = -1, vEles = -1, vi = 0;
  const linhas = p.linhas.flatMap((l) => {
    if (!l.tipo.startsWith('pen')) return l.tipo === 'fim' && !acabou ? [] : [{ l, texto: null as string | null }];
    if (l.tipo === 'penaltis' || l.tipo === 'penMinha') return [{ l, texto: null }];
    const quem = l.quem === 'eles' ? 'eles' : 'nos', n = quem === 'nos' ? ++vNos : ++vEles;
    return ++vi > v ? [] : [{ l, texto: nome(quem, n) }];
  });
  const nomes = { eu, nos: nos.base.nome, eles: eles.base.nome, colega: nos.craque, rival: eles.craque };
  return (
    <div className="partida disputa">
      <header><div className="placar-tv"><Escudo id={ordem[0]![0].id} tam={34} /><b>{ordem[0]![0].sigla}</b><strong key={`a${ordem[0]![2]}`} className={ordem[0]![2] ? 'vira' : ''}>{ordem[0]![2]}</strong><i>{acabou ? 'Fim' : 'Pên.'}</i><strong key={`b${ordem[1]![2]}`} className={ordem[1]![2] ? 'vira' : ''}>{ordem[1]![2]}</strong><b>{ordem[1]![0].sigla}</b><Escudo id={ordem[1]![0].id} tam={34} /></div>
        <div className="penaltis" role="status">{ordem.map(([{ sigla: s }, l, , q]) => (
          <p key={q} aria-label={`${s}: ${l.filter(Boolean).length} convertidos`}><b>{s}</b>{Array.from({ length: casas }, (_, i) => <i key={i} className={`${l[i] === undefined ? '' : l[i] ? 'foi' : 'perdeu'} ${q === 'nos' && i === MINHA ? 'minha' : ''} ${!acabou && q === vez && i === k ? 'agora' : ''}`} />)}<strong>{l.filter(Boolean).length}</strong></p>))}</div></header>
      <div className="campo"><Campinho p={p} sit={sit} c1={nos.base.c1} r1={nos.base.c2} c2={cores[0]} r2={cores[1]} pele={pele} cabelo={cabelo} rapido={rapido} calmo={calmo} />
        {diz && diz.n === v && !rolando && !aberta && !acabou && <div key={diz.n} className={`diz-penal ${diz.bom ? 'bom' : 'ruim'}`} role="status">{DIZ[diz.fim]}</div>}
        {aberta && !rolando && <div className="sua-vez" role="status">É com você!</div>}
        {!acabou && <div className="velocidade" role="group" aria-label="Velocidade do jogo">{[false, true].map((r) => <button key={String(r)} aria-pressed={rapido === r} onClick={() => velocidade(r)}>{r ? '2x' : '1x'}</button>)}</div>}</div>
      <div className="vez-penal">
        {acabou ? <p><b>{passou(p) ? 'Vencemos nos pênaltis!' : 'Perdemos nos pênaltis'}</b><span>{gn} x {ge}</span></p>
          : <p><Escudo id={dono.base.id} tam={30} /><b>{sou ? `Agora é você, ${eu}` : `${nome(vez, k)} bate para ${artigo(dono.base.nome)} ${dono.base.nome}`}</b><span>{k + 1}ª de {Math.max(5, k + 1)}{peso(ja, vez) && `. ${peso(ja, vez)}`}</span></p>}
        {!acabou && <em className={ja.nos.length <= MINHA ? 'espera' : ''}>{minhaVez(ja)}</em>}
      </div>
      <ol className="narracao" aria-live="polite">{linhas.slice(-10).reverse().map(({ l, texto }, i) => (
        <li key={linhas.length - i} className={`${l.quem} ${l.gol ? 'gol-linha' : ''}`}><i>{l.tipo.startsWith('pen') ? '●' : `${l.min}'`}</i>{textoLinha(l.tipo, l.texto, { ...nomes, time: l.quem === 'nos' ? nos.base.nome : eles.base.nome, nome: texto ?? (l.quem === 'nos' ? nos.craque : eles.craque) })}</li>))}</ol>
      <footer>{acabou ? fim : <><p className="rodape-penal">{titulo}</p>{sair && <button className="texto" onClick={sair}>Outras situações</button>}</>}</footer>
    </div>
  );
}
