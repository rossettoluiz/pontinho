import { Component, type ReactNode } from "react";

/** Se algo inesperado quebrar, mostra uma saída em vez de uma tela branca travada. */
export class RedeDeSeguranca extends Component<{ children: ReactNode }, { quebrou: boolean }> {
  state = { quebrou: false };
  static getDerivedStateFromError() { return { quebrou: true }; }
  componentDidCatch(erro: unknown) { console.error("Erro no Pontinho", erro); }
  render() {
    if (!this.state.quebrou) return this.props.children;
    return (
      <div className="tela flex flex-col items-center justify-center gap-4 bg-stone-100 p-8 text-center">
        <p className="text-xl font-extrabold text-stone-900">Algo deu errado</p>
        <p className="text-sm text-stone-600">Suas partidas estão salvas. Toque abaixo para continuar.</p>
        <button onClick={() => location.reload()} className="bg-red-600 text-white font-extrabold px-8 py-3.5 rounded-2xl">Reabrir</button>
      </div>
    );
  }
}
