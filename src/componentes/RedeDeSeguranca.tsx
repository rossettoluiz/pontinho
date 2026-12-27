import { Component, type ReactNode } from "react";

/** Se algo inesperado quebrar, mostra uma saída em vez de uma tela branca travada. */
export class RedeDeSeguranca extends Component<{ children: ReactNode }, { quebrou: boolean }> {
  state = { quebrou: false };
  static getDerivedStateFromError() { return { quebrou: true }; }
  componentDidCatch(erro: unknown) { console.error("Erro no Pontinho", erro); }
  render() {
    if (!this.state.quebrou) return this.props.children;
    return (
      <div className="tela flex flex-col items-center justify-center gap-4 bg-feltro text-feltro-tinta p-8 text-center">
        <p className="text-[26px] font-extrabold">Algo deu errado</p>
        <p className="text-xl">Suas partidas estão salvas. Toque abaixo para continuar.</p>
        <button onClick={() => location.reload()} className="principal max-w-xs">Reabrir</button>
      </div>
    );
  }
}
