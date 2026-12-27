import type { ReactNode } from "react";

/** Painel que sobe da parte de baixo da tela. */
export function Painel({ titulo, subtitulo, onFechar, children, rodape }: {
  titulo: string; subtitulo?: string; onFechar: () => void; children?: ReactNode; rodape?: ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-20 flex items-end justify-center" role="dialog" aria-modal="true" aria-label={titulo}>
      <div className="absolute inset-0 bg-black/55" onClick={onFechar} />
      <div className="subir relative bg-white w-full max-w-md rounded-t-3xl flex flex-col max-h-[88%]">
        <div className="px-6 pt-3 pb-3.5 border-b border-stone-100 flex-shrink-0">
          <div className="w-9 h-1 bg-stone-200 rounded-full mx-auto mb-3.5" />
          <h3 className="text-lg font-extrabold text-stone-900">{titulo}</h3>
          {subtitulo && <p className="text-[13px] text-stone-500 mt-0.5">{subtitulo}</p>}
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-6">{children}</div>
        {rodape && <div className="px-6 pt-4 flex-shrink-0 base-segura space-y-2">{rodape}</div>}
      </div>
    </div>
  );
}
