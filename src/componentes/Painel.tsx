import type { ReactNode } from "react";
import { X } from "lucide-react";

/** Painel que sobe da parte de baixo da tela. */
export function Painel({ titulo, subtitulo, onFechar, children, rodape }: {
  titulo: string; subtitulo?: string; onFechar: () => void; children?: ReactNode; rodape?: ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-20 flex items-end justify-center px-2" role="dialog" aria-modal="true" aria-label={titulo}
      style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}>
      <div className="absolute inset-0 bg-[#041c0e]/55" onClick={onFechar} />
      <div className="subir relative bg-white text-tinta w-full max-w-md rounded-[34px] flex flex-col max-h-[90%] overflow-hidden shadow-2xl">
        <div className="flex items-start gap-3 pl-5 pr-4 pt-5 pb-2 flex-shrink-0">
          <div className="flex-1 min-w-0 pt-1">
            <h3 className="text-[25px] leading-tight font-extrabold break-words">{titulo}</h3>
            {subtitulo && <p className="text-lg leading-snug text-apoio mt-1">{subtitulo}</p>}
          </div>
          <button onClick={onFechar} aria-label="Fechar" className="suave w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0"><X size={24} /></button>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 pb-3">{children}</div>
        {rodape && <div className="px-4 pt-1 pb-4 flex-shrink-0 space-y-2.5">{rodape}</div>}
      </div>
    </div>
  );
}

/** Duas opções lado a lado, uma sempre marcada. */
export function Abas<T extends string>({ opcoes, atual, onMudar, className }: {
  opcoes: { valor: T; texto: string }[]; atual: T; onMudar: (v: T) => void; className: string;
}) {
  return (
    <div className={`${className} grid grid-cols-2 p-1 rounded-full`}>
      {opcoes.map((o) => (
        <button key={o.valor} onClick={() => onMudar(o.valor)} aria-pressed={o.valor === atual}
          className={`min-h-[50px] rounded-full text-[19px] font-bold ${o.valor === atual ? "bg-tinta text-white" : ""}`}>{o.texto}</button>
      ))}
    </div>
  );
}
