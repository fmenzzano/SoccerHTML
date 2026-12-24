import { useState } from 'react';
import { baixar, confirmarCodigo, entrou, enviarJa, pedirCodigo, sairDaConta, temNuvem } from '../save/nuvem';
import { gerarArquivo, gerarCodigo, lerArquivo, lerCodigo } from '../save/codigo';
import type { Salvo } from '../save/local';
import { Icone } from './Icone';
import type { Carreira } from '../core/carreira';
import * as L from './loja';

const resumo = (c: Carreira) => `${c.nome}, ano ${c.ano}, rodada ${c.rodada + 1}`;

/** Leva a carreira para outro aparelho: por conta (se configurada) ou por código. */
export function Conta({ fechar, trocou }: { fechar: () => void; trocou: () => void }) {
  const c = L.useLoja((s) => s.salvo.carreira);
  const [msg, setMsg] = useState('');
  const [codigo, setCodigo] = useState('');
  const [nova, setNova] = useState<Carreira | null>(null);
  const copiar = async () => {
    const t = await gerarCodigo(c!);
    try { await navigator.clipboard.writeText(t); setMsg('Código copiado. Guarde em um lugar seguro.'); } catch { setCodigo(t); setMsg('Copie o código do campo abaixo.'); }
  };
  const abrir = async () => { const x = await lerCodigo(codigo); setNova(x); setMsg(x ? '' : 'Esse código não abriu. Confira se copiou inteiro.'); };
  return (
    <div className="folha">
      <h1>Salvar ou abrir carreira</h1>
      {temNuvem() && <Entrar />}
      <Arquivo trocou={trocou} />
      <section>
        <h2>Ou por código</h2>
        <p>Um texto para copiar e colar, quando não der para mandar arquivo.</p>
        {c && <button className="secundario" onClick={() => void copiar()}>Copiar código de {c.nome}</button>}
        <label className="campo"><span>Colar um código</span><textarea rows={3} value={codigo} spellCheck={false} onChange={(e) => { setCodigo(e.target.value); setNova(null); }} /></label>
        {nova ? <button className="principal" onClick={() => { L.salvar({ carreira: nova, jaJogou: true }); setNova(null); setCodigo(''); setMsg('Carreira aberta.'); }}>{c ? `Trocar por ${resumo(nova)}` : `Abrir ${resumo(nova)}`}</button>
          : <button className="secundario" disabled={!codigo.trim()} onClick={() => void abrir()}>Abrir código</button>}
        {msg && <p role="status">{msg}</p>}
      </section>
      <div className="fim-folha"><button className="principal" onClick={fechar}>Pronto</button></div>
    </div>
  );
}

/** iPhone e Android abrem a folha de compartilhar; no computador o arquivo desce direto. */
async function salvarArquivo(s: Salvo): Promise<string> {
  const f = gerarArquivo(s);
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) {
    try { await navigator.share({ files: [f] }); return 'Pronto. Guarde esse arquivo: ele é a sua carreira.'; } catch (e) { if ((e as Error).name === 'AbortError') return ''; }
  }
  const a = document.createElement('a'), url = URL.createObjectURL(f);
  a.href = url; a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return `Arquivo salvo: ${f.name}`;
}
function Arquivo({ trocou }: { trocou: () => void }) {
  const salvo = L.useLoja((s) => s.salvo), c = salvo.carreira;
  const [msg, setMsg] = useState(''), [novo, setNovo] = useState<Salvo | null>(null);
  const escolher = async (f: File | undefined) => { if (!f) return; const x = await lerArquivo(f).catch(() => null); setNovo(x); setMsg(x ? '' : 'Esse arquivo não é uma carreira do jogo.'); };
  const trocar = () => { const n = novo!; L.salvar({ ...n, tutorial: true, jaJogou: true, recorde: Math.max(n.recorde, salvo.recorde), recordeGols: Math.max(n.recordeGols, salvo.recordeGols) }); trocou(); };
  return (
    <section className="arquivo">
      <h2>Arquivo da carreira</h2>
      <p>Salve o arquivo em um aparelho e abra no outro. No iPhone, o Safari e o ícone na Tela de Início guardam carreiras separadas: use o arquivo para passar de um para o outro.</p>
      {c && <button className="principal" onClick={() => void salvarArquivo(salvo).then(setMsg)}><Icone nome="nuvem" />Salvar arquivo</button>}
      {novo ? <div className="recomecar" role="alertdialog" aria-label="Abrir carreira"><p>{c ? `Abrir ${resumo(novo.carreira!)}? Ela toma o lugar de ${resumo(c)}.` : `Abrir ${resumo(novo.carreira!)}?`}</p>
        <div className="grupo"><button onClick={() => setNovo(null)}><b>Cancelar</b></button><button aria-pressed onClick={trocar}><b>Abrir</b></button></div></div>
        : <label className="secundario escolhe-arquivo">Abrir arquivo<input type="file" onChange={(e) => { const q = e.currentTarget; void escolher(q.files?.[0]).finally(() => { q.value = ''; }); }} /></label>}
      {msg && <p role="status">{msg}</p>}
    </section>
  );
}

function Entrar() {
  const local = L.useLoja((s) => s.salvo);
  const [dentro, setDentro] = useState(entrou());
  const [email, setEmail] = useState('');
  const [cod, setCod] = useState('');
  const [passo, setPasso] = useState<'email' | 'codigo'>('email');
  const [ocupado, setOcupado] = useState(false);
  const [msg, setMsg] = useState('');
  const [remota, setRemota] = useState<{ carreira: Carreira; mudou: number } | null>(null);
  const fazer = async (f: () => Promise<void>, erro: string) => { setOcupado(true); setMsg(''); try { await f(); } catch { setMsg(erro); } setOcupado(false); };

  const confirmar = () => fazer(async () => {
    await confirmarCodigo(email.trim(), cod);
    setDentro(true);
    const r = await baixar();
    if (r && local.carreira && r.carreira.seed !== local.carreira.seed) { setRemota(r); return; }
    if (r && (!local.carreira || r.mudou > local.mudou)) L.salvar({ carreira: r.carreira, jaJogou: true });
    else if (local.carreira) await enviarJa(local.carreira, local.mudou);
    setMsg('Pronto. A carreira agora acompanha a sua conta.');
  }, 'Código errado ou vencido. Tente de novo.');

  if (remota && local.carreira) return (
    <section><h2>Qual carreira continua?</h2><p>A outra será substituída.</p>
      <button className="secundario" onClick={() => { L.salvar({ carreira: remota.carreira }); setRemota(null); }}>Da conta: {resumo(remota.carreira)}</button>
      <button className="secundario" onClick={() => void fazer(async () => { await enviarJa(local.carreira!, Date.now()); setRemota(null); }, 'Sem conexão. Tente de novo.')}>Deste aparelho: {resumo(local.carreira)}</button>
      {msg && <p role="status">{msg}</p>}</section>
  );
  if (dentro) return <section><h2>Sua conta</h2><p role="status">{msg || 'A carreira é salva na sua conta a cada jogada.'}</p><button className="secundario" onClick={() => { sairDaConta(); setDentro(false); setPasso('email'); setMsg(''); }}>Sair da conta</button></section>;
  return (
    <section><h2>Entrar com e-mail</h2>
      {passo === 'email' ? (
        <form onSubmit={(e) => { e.preventDefault(); void fazer(async () => { await pedirCodigo(email.trim()); setPasso('codigo'); }, 'Não deu para enviar o código. Confira o e-mail e a internet.'); }}>
          <label className="campo"><span>E-mail</span><input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <button className="principal" disabled={ocupado}>{ocupado ? 'Enviando…' : 'Receber código'}</button>
        </form>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); void confirmar(); }}>
          <label className="campo"><span>Código de 6 dígitos enviado para {email}</span><input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={cod} onChange={(e) => setCod(e.target.value.replace(/\D/g, ''))} /></label>
          <button className="principal" disabled={ocupado || cod.length < 6}>{ocupado ? 'Conferindo…' : 'Entrar'}</button>
          <button type="button" className="texto" onClick={() => { setPasso('email'); setCod(''); setMsg(''); }}>Trocar e-mail</button>
        </form>
      )}
      {msg && <p role="status">{msg}</p>}
    </section>
  );
}
