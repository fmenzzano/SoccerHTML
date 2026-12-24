import { useState } from 'react';
import { baixar, confirmarCodigo, entrou, enviarJa, pedirCodigo, sairDaConta, temNuvem } from '../save/nuvem';
import { gerarCodigo, lerCodigo } from '../save/codigo';
import type { Carreira } from '../core/carreira';
import * as L from './loja';

const resumo = (c: Carreira) => `${c.nome}, ano ${c.ano}, rodada ${c.rodada + 1}`;

/** Leva a carreira para outro aparelho: por conta (se configurada) ou por código. */
export function Conta({ fechar }: { fechar: () => void }) {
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
      <h1>Guardar a carreira</h1>
      {temNuvem() && <Entrar />}
      <section>
        <h2>Código da carreira</h2>
        <p>A carreira fica salva neste aparelho. Com o código você continua em outro.</p>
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
