import { Component, type ReactNode } from 'react';
import { salvarArquivo } from './arquivo';
import * as L from './loja';

/** Erro em uma tela mostra uma saída, não uma página em branco. A carreira já está gravada: cada passo grava. */
export class Rede extends Component<{ children: ReactNode }, { caiu: boolean; msg: string }> {
  override state = { caiu: false, msg: '' };
  static getDerivedStateFromError() { return { caiu: true }; }
  override render() {
    if (!this.state.caiu) return this.props.children;
    const s = L.useLoja.getState().salvo;
    return (
      <div className="moldura caiu" role="alert">
        <h1>Essa tela falhou</h1>
        <p>{s.carreira ? 'Sua carreira está guardada. Abra o jogo de novo para continuar de onde parou.' : 'Abra o jogo de novo para continuar.'}</p>
        <button className="principal" onClick={() => location.reload()}>Abrir de novo</button>
        {s.carreira && <button className="texto" onClick={() => void salvarArquivo(s).then((msg) => this.setState({ msg }))}>Salvar arquivo da carreira</button>}
        {this.state.msg && <p role="status">{this.state.msg}</p>}
      </div>
    );
  }
}
