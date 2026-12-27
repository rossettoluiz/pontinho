import { Pencil, RefreshCw, Shuffle, UserPlus, Wallet } from "lucide-react";
import { dinheiro } from "../lib/formato";
import { ehApostada, valorDoBolo } from "../lib/jogo";
import type { Partida } from "../tipos";

export function Eliminado({ nome, pontos, posicao, total, onContinuar }: {
  nome: string; pontos: number; posicao: number; total: number; onContinuar: () => void;
}) {
  return (
    <div className="fixed inset-0 z-30 bg-stone-900/95 flex items-center justify-center p-6" role="dialog" aria-modal="true">
      <div className="bg-white rounded-2xl p-8 text-center w-full max-w-xs border-t-[6px] border-red-600">
        {total > 1 && <p className="text-xs font-bold text-stone-500 mb-2">{posicao} de {total} eliminados nesta rodada</p>}
        <p className="text-xs font-bold text-red-600 uppercase tracking-wider mb-3">Eliminado!</p>
        <p className="text-2xl font-black text-stone-900 mb-2 break-words">{nome}</p>
        <p className="text-sm text-stone-500 mb-1">saiu com</p>
        <p className="text-6xl font-black text-red-600 leading-none mb-1 tabular-nums">{pontos}</p>
        <p className="text-xs text-stone-500 mb-5">pontos</p>
        <button onClick={onContinuar} className="w-full bg-red-600 text-white font-extrabold py-3.5 rounded-xl">{posicao < total ? "Próximo" : "Continuar"}</button>
      </div>
    </div>
  );
}

export function RodadaEncerrada({ numero, bateu, embaralha, onContinuar, onTrocar }: {
  numero: number; bateu: string; embaralha: string; onContinuar: () => void; onTrocar: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[15] bg-stone-100 flex items-center justify-center p-6" role="dialog" aria-modal="true">
      <div className="w-full max-w-xs text-center">
        <p className="text-sm font-semibold text-stone-500 mb-8">Rodada {numero} encerrada. <strong className="text-green-700">{bateu}</strong> bateu.</p>
        <div className="w-20 h-20 rounded-full bg-red-600 text-white flex items-center justify-center mx-auto mb-5"><Shuffle size={36} /></div>
        <p className="text-base text-stone-600 mb-1">Agora quem embaralha é</p>
        <p className="text-4xl font-black text-stone-900 mb-10 break-words">{embaralha}</p>
        <button onClick={onContinuar} className="w-full bg-red-600 text-white font-extrabold py-4 rounded-2xl">Ir para a rodada {numero + 1}</button>
        <button onClick={onTrocar} className="w-full py-4 text-sm font-semibold text-stone-600">Trocar quem embaralha</button>
      </div>
    </div>
  );
}

export function Vencedor({ partida, nome, onDeNovo, onMudar, onAcertar, onCorrigir, onSair }: {
  partida: Partida; nome: string;
  onDeNovo: () => void; onMudar: () => void; onAcertar: () => void; onCorrigir: () => void; onSair: () => void;
}) {
  const pontos = partida.participants.find((p) => p.playerId === partida.winnerId)?.score ?? 0;
  const secundario = "w-full bg-white/10 text-white font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 border border-white/20";
  return (
    <div className="fixed inset-0 z-[15] bg-stone-900 overflow-y-auto" role="dialog" aria-modal="true">
      <div className="min-h-full flex flex-col items-center justify-center text-center p-7">
        <span className="text-6xl mb-1">🏆</span>
        <p className="text-xs font-bold text-white/60 uppercase tracking-widest mb-2">Vencedor!</p>
        <p className="text-4xl font-black text-white leading-tight mb-4 break-words max-w-full">{nome}</p>
        {ehApostada(partida) ? (
          <>
            <p className="text-sm text-white/60 mb-1">leva o bolo de</p>
            <p className="text-5xl font-black text-green-500 mb-8 tabular-nums">{dinheiro(valorDoBolo(partida))}</p>
          </>
        ) : (
          <>
            <p className="text-sm text-white/60 mb-1">venceu com</p>
            <p className="text-5xl font-black text-green-500 tabular-nums">{pontos}</p>
            <p className="text-sm text-white/60 mb-8">{pontos === 1 ? "ponto" : "pontos"}, em {partida.rounds.length} {partida.rounds.length === 1 ? "rodada" : "rodadas"}</p>
          </>
        )}
        <div className="w-full max-w-xs space-y-2.5">
          <button onClick={onDeNovo} className="w-full bg-red-600 text-white font-extrabold py-3.5 rounded-2xl flex items-center justify-center gap-2"><RefreshCw size={17} /> Jogar de novo</button>
          <button onClick={onMudar} className={secundario}><UserPlus size={17} /> Mudar jogadores ou aposta</button>
          {ehApostada(partida) && <button onClick={onAcertar} className={secundario}><Wallet size={17} /> Acertar as contas</button>}
          <div className="flex justify-center gap-6 pt-1 text-sm font-semibold text-white/70">
            <button onClick={onCorrigir} className="py-3 flex items-center gap-1.5"><Pencil size={14} /> Corrigir rodada</button>
            <button onClick={onSair} className="py-3">Ir para o início</button>
          </div>
        </div>
      </div>
    </div>
  );
}
