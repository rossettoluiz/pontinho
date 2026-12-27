import { useState, type ReactNode } from "react";
import { ChevronDown, Shuffle } from "lucide-react";
import { ListaArrastavel } from "../componentes/ListaArrastavel";
import { Quadradinhos } from "../componentes/Quadradinhos";
import { dinheiro, faixaDePontos } from "../lib/formato";
import { ehApostada, emJogo, historicoDoJogador, quemEmbaralha, valorDoBolo } from "../lib/jogo";
import type { Participante, Partida } from "../tipos";

export function Mesa({ partida, nomeDe, onRegistrar, onCorrigir, onTrocarVez, onAdicionar, onReordenar, onDescartar }: {
  partida: Partida; nomeDe: (id: string) => string;
  onRegistrar: () => void; onCorrigir: () => void; onTrocarVez: () => void; onAdicionar: () => void;
  onReordenar: (ids: string[]) => void; onDescartar: () => void;
}) {
  const [abertos, setAbertos] = useState<Record<string, boolean>>({});

  const feitas = partida.rounds.length;
  const vez = quemEmbaralha(partida);
  const ativos = emJogo(partida);
  const eliminados = partida.participants.filter((p) => p.eliminated).sort((a, b) => a.score - b.score);

  const linha = (p: Participante, alca?: ReactNode) => (
    <Linha partida={partida} p={p} nome={nomeDe(p.playerId)} alca={alca} embaralha={p.playerId === vez}
      aberto={!!abertos[p.playerId]} onAbrir={() => setAbertos((s) => ({ ...s, [p.playerId]: !s[p.playerId] }))} />
  );

  return (
    <div className="min-h-full flex flex-col">
      <div className="bg-stone-900 px-4 pb-4">
        <div className="flex items-baseline justify-between mb-2">
          <p className="text-lg font-extrabold text-white">Rodada {feitas + 1}</p>
          <p className="text-[13px] text-white/60">
            {ehApostada(partida) ? `${dinheiro(partida.betValue)} cada · bolo ${dinheiro(valorDoBolo(partida))}` : "Sem aposta"}
          </p>
        </div>
        <Quadradinhos feitas={feitas} />
        {vez && (
          <button onClick={onTrocarVez} className="mt-3 w-full bg-white/10 rounded-xl pl-3 pr-4 h-12 flex items-center gap-2.5 text-left">
            <Shuffle size={18} className="text-amber-400 flex-shrink-0" />
            <span className="flex-1 min-w-0 truncate text-sm text-white/70">Embaralha: <strong className="text-white text-base">{nomeDe(vez)}</strong></span>
            <span className="text-[13px] font-bold text-white/70">Trocar</span>
          </button>
        )}
      </div>

      <div className="flex-1 px-4 pt-3 pb-4">
        <p className="text-xs text-stone-500 mb-2 px-1">Segure um nome e arraste para mudar a ordem na mesa.</p>
        <ListaArrastavel ids={ativos.map((p) => p.playerId)} nomeDe={nomeDe} onReordenar={onReordenar}>
          {(id, alca) => linha(ativos.find((p) => p.playerId === id)!, alca)}
        </ListaArrastavel>

        {eliminados.length > 0 && (
          <div className="pt-3 mt-3 border-t border-dashed border-stone-300 space-y-1.5">
            <p className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">Eliminados</p>
            {eliminados.map((p) => <div key={p.playerId}>{linha(p)}</div>)}
          </div>
        )}

        <div className="pt-3 text-[13px] font-semibold text-stone-600">
          {feitas > 0 && <button onClick={onCorrigir} className="w-full py-3">Corrigir rodada {feitas}</button>}
          <button onClick={onAdicionar} className="w-full py-3">+ Adicionar jogador</button>
          <button onClick={onDescartar} className="w-full py-3 text-stone-500">Descartar e iniciar nova partida</button>
        </div>
      </div>

      <div className="sticky bottom-0 z-[5] bg-stone-100 border-t border-stone-200 px-4 pt-3 base-segura">
        <button onClick={onRegistrar} className="w-full bg-red-600 text-white font-extrabold py-4 rounded-2xl">Registrar rodada {feitas + 1}</button>
      </div>
    </div>
  );
}

function Linha({ partida, p, nome, alca, embaralha, aberto, onAbrir }: {
  partida: Partida; p: Participante; nome: string; alca?: ReactNode; embaralha: boolean; aberto: boolean; onAbrir: () => void;
}) {
  const faixa = faixaDePontos(p.score);
  const fora = p.eliminated;
  const historico = aberto ? historicoDoJogador(partida, p.playerId) : [];
  return (
    <div className={`bg-white rounded-lg shadow-sm overflow-hidden ${fora ? "opacity-70" : ""}`}>
      <div className="flex items-stretch">
        <div className={`w-[5px] flex-shrink-0 ${fora ? "bg-stone-300" : faixa.faixa}`} />
        {alca}
        <button onClick={onAbrir} aria-expanded={aberto} className={`flex-1 min-w-0 flex items-center gap-2 py-2.5 pr-3 text-left ${alca ? "" : "pl-4"}`}>
          <span className="flex-1 min-w-0">
            <span className="flex items-center gap-1.5">
              <span className={`text-[15px] font-bold truncate ${fora ? "text-stone-500 line-through" : "text-stone-900"}`}>{nome}</span>
              {embaralha && <Shuffle size={15} className="text-amber-600 flex-shrink-0" aria-label="embaralha" />}
            </span>
            <span className={`block text-xs font-semibold ${fora ? "text-stone-500" : faixa.texto}`}>
              {fora ? "Eliminado" : faixa.rotulo}{p.lateEntry && <span className="text-stone-500 font-medium"> · entrada tardia</span>}
            </span>
          </span>
          <span className={`text-[28px] font-extrabold tabular-nums leading-none ${fora ? "text-stone-500" : faixa.texto}`}>{p.score}</span>
          <ChevronDown size={16} className={`text-stone-400 flex-shrink-0 ${aberto ? "rotate-180" : ""}`} />
        </button>
      </div>
      {aberto && (
        <div className="px-4 py-2.5 border-t border-stone-100 space-y-1">
          {historico.length === 0 && <p className="text-xs text-stone-500">Ainda sem rodadas registradas.</p>}
          {historico.map((h) => (
            <div key={h.numero} className="flex justify-between text-xs">
              <span className="text-stone-600">Rodada {h.numero}</span>
              <span className={`font-bold tabular-nums ${h.bateu ? "text-green-700" : "text-stone-700"}`}>{h.bateu ? "Bateu" : `+${h.pontos} pts`}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
