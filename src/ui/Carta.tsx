/** A carta do jogador, os quatro medidores do Início e o radar de atributos. */
import { useId, type CSSProperties } from 'react';
import * as K from '../core/carreira';
import * as V from '../core/vida';
import { chuteira } from '../data/chuteiras';
import { NOME_ATRIBUTO, SIGLA_ATRIBUTO } from '../data/textos';
import { Pessoa } from './Avatar';
import { Escudo } from './Escudo';
import { corDe } from './Barras';
import { Icone } from './Icone';
import * as C from './carreira';

/** Metal da carta: sobe junto com o overall. */
const METAIS = [
  { ate: 60, nome: 'bronze', luz: '#f0b98c', cor: '#c97f4b', fundo: '#8a4a22', letra: '#101a2b' },
  { ate: 70, nome: 'prata', luz: '#f4f7fb', cor: '#c3ccd9', fundo: '#8592a8', letra: '#101a2b' },
  { ate: 80, nome: 'ouro', luz: '#fff0b0', cor: '#ffc91f', fundo: '#c98a0a', letra: '#101a2b' },
  { ate: 999, nome: 'craque', luz: '#2f6bd8', cor: '#14315a', fundo: '#06142a', letra: '#ffe27a' },
] as const;
const FORMA = 'M82 3Q100 13 126 11L136 20Q146 25 159 25V190Q159 206 143 212L98 226Q88 229 82 235Q76 229 66 226L21 212Q5 206 5 190V25Q18 25 28 20L38 11Q64 13 82 3Z';

export function Carta({ c }: { c: K.Carreira }) {
  const k = useId(), o = K.media(c.ficha), mais = K.maisOverall(c), m = METAIS.find((x) => o < x.ate)!, letra = m.letra;
  return (
    <button className="carta" onClick={() => C.explicarOverall()} aria-label={`Overall ${o}${mais > 0 ? `, mais ${mais} dos itens` : ''}. Carta ${m.nome} de ${c.nome}`}>
      <svg viewBox="0 0 164 238" aria-hidden="true">
        <defs>
          <linearGradient id={`${k}g`} x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stopColor={m.luz} /><stop offset=".45" stopColor={m.cor} /><stop offset="1" stopColor={m.fundo} /></linearGradient>
          <clipPath id={`${k}f`}><path d={FORMA} /></clipPath><clipPath id={`${k}b`}><path d="M40 0H164V126H40Z" /></clipPath>
        </defs>
        <path d={FORMA} fill={`url(#${k}g)`} />
        <g clipPath={`url(#${k}f)`}>
          <path d="M100 0L30 238H70L140 0ZM152 0L82 238H94L164 0Z" fill="#fff" opacity=".16" />
          <g clipPath={`url(#${k}b)`}><g transform="translate(51 24) scale(1.12)"><Pessoa pele={c.pele} a={c.aparencia} usa={c.usa} clube={c.clube} chuteira={chuteira(c.calcada).cor} /></g></g>
          <path d="M0 126H164V152H0Z" fill="#101a2b" />
          <path className="brilho" d="M-60 0H-25L-75 238H-110Z" fill="#fff" opacity=".38" />
        </g>
        <path d={FORMA} fill="none" stroke="#101a2b" strokeWidth="4" strokeLinejoin="round" /><path d={FORMA} fill="none" stroke={m.luz} strokeWidth="1.5" strokeLinejoin="round" />
        <g fontWeight="800" fill={letra}>
          <text x="34" y="62" fontSize="43" textAnchor="middle">{o}</text>
          {mais > 0 && <><rect x="17" y="67" width="34" height="18" rx="5" fill="#0a6f64" /><text x="34" y="81" fontSize="15" textAnchor="middle" fill="#fff">+{mais}</text></>}
          <text x="82" y="146" fontSize="20" textAnchor="middle" fill="#fff6e0" textLength={c.nome.length > 13 ? 136 : undefined} lengthAdjust="spacingAndGlyphs">{c.nome.toUpperCase()}</text>
          {K.ATRIBUTOS.map((a, i) => { const x = i < 4 ? 29 : 90, y = 167 + (i < 4 ? i : i - 4) * 14.5; return <g key={a} fontSize="15.5"><text x={x + 18} y={y} textAnchor="end">{c.ficha[a]}</text><text x={x + 23} y={y} fontWeight="600">{SIGLA_ATRIBUTO[a]}</text></g>; })}
          <path d="M82 160V216" stroke={letra} strokeWidth="1.2" opacity=".4" />
        </g>
        <g transform={`translate(20 ${mais > 0 ? 90 : 74})`}><Escudo id={c.clube} tam={28} /></g>
      </svg>
    </button>
  );
}

const LUGAR = { energia: ['Energia', 'raio'], moral: ['Técnico', 'apito'], elenco: ['Elenco', 'pessoas'], torcida: ['Torcida', 'coracao'] } as const;
/** O que você administra de um jogo para o outro. Tocar leva para onde melhora. */
export function Medidores({ c }: { c: K.Carreira }) {
  const v = { energia: K.energiaHoje(c), moral: c.moral, elenco: c.elenco, torcida: c.torcida }, baixo = { energia: V.VIDA.bancoEnergia, moral: V.VIDA.bancoMoral, elenco: 35, torcida: 35 };
  return <div className="medidores">{(Object.keys(LUGAR) as (keyof typeof LUGAR)[]).map((k) => { const n = Math.round(v[k]), [nome, icone] = LUGAR[k], cor = v[k] < baixo[k] ? 'baixo' : ''; return (
    <button key={k} className={cor} style={v[k] < baixo[k] ? undefined : { '--cor': corDe(n) } as CSSProperties} onClick={() => (k === 'energia' ? C.irAba('loja', 'performance') : C.irAba('semana'))} aria-label={`${nome}: ${n}%. Ver como melhorar`}><Icone nome={icone} /><span>{nome}</span><em>{n}</em><i><b style={{ width: `${n}%` }} /></i></button>); })}</div>;
}

const RAIO = 82, N = K.ATRIBUTOS.length;
const ponto = (i: number, r: number): [number, number] => { const a = (i / N) * 2 * Math.PI - Math.PI / 2; return [Math.cos(a) * r, Math.sin(a) * r]; };
const volta = (r: (i: number) => number) => `M${K.ATRIBUTOS.map((_, i) => ponto(i, r(i)).map((x) => x.toFixed(1)).join(' ')).join('L')}Z`;
/** Os sete atributos de uma vez. O traço verde é o que chuteira e itens somam. */
export function Radar({ c }: { c: K.Carreira }) {
  const e = K.emCampo(c, 100), soma = K.ATRIBUTOS.some((a) => e[a] > c.ficha[a]), o = K.media(c.ficha), mais = K.maisOverall(c);
  // A moldura acompanha o seu nível: assim dá para ver onde você é forte e onde é fraco. Cada anel vale 10.
  const tudo = K.ATRIBUTOS.flatMap((a) => [c.ficha[a], e[a]]), teto = Math.min(100, Math.ceil((Math.max(...tudo) + 5) / 10) * 10), piso = Math.max(0, Math.floor((Math.min(...tudo) - 14) / 10) * 10);
  const raio = (v: number) => (Math.max(0, Math.min(teto, v) - piso) / (teto - piso)) * RAIO, aneis = Array.from({ length: (teto - piso) / 10 - 1 }, (_, i) => piso + 10 * (i + 1));
  return (
    <figure className="radar">
      <svg viewBox="-172 -112 344 220" role="img" aria-label={`Seus atributos: ${K.ATRIBUTOS.map((a) => `${NOME_ATRIBUTO[a]} ${c.ficha[a]}`).join(', ')}`}>
        <path d={volta(() => RAIO)} className="fundo" />
        {aneis.map((v) => <path key={v} d={volta(() => raio(v))} className="anel-radar" />)}
        {K.ATRIBUTOS.map((a, i) => { const [x, y] = ponto(i, RAIO); return <path key={a} d={`M0 0L${x} ${y}`} className="anel-radar" />; })}
        <g className="forma">
          {soma && <path d={volta((i) => raio(e[K.ATRIBUTOS[i]!]))} className="com-itens" />}
          <path d={volta((i) => raio(c.ficha[K.ATRIBUTOS[i]!]))} className="base" />
          {K.ATRIBUTOS.map((a, i) => { const [x, y] = ponto(i, raio(c.ficha[a])); return <circle key={a} cx={x} cy={y} r="4" />; })}
        </g>
        {K.ATRIBUTOS.map((a, i) => { const [x, y] = ponto(i, RAIO + 9), lado = Math.abs(x) < 5 ? 'middle' : x > 0 ? 'start' : 'end', nome = a === 'forca' ? 'Força' : NOME_ATRIBUTO[a];
          return <text key={a} x={x} y={i === 0 ? y - 1 : y + 6 + (y > 60 ? 6 : 0)} textAnchor={lado}>{nome} <tspan>{c.ficha[a]}</tspan></text>; })}
      </svg>
      <figcaption><span><i />Você, <b>{o}</b></span>{soma && <span className="itens"><i />Com chuteira e itens, <b>{o + mais}</b></span>}</figcaption>
    </figure>
  );
}
