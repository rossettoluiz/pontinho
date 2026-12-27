import { useState } from "react";
import { ChevronDown, ChevronUp, Trophy } from "lucide-react";
import { diaPorExtenso, dinheiro, hora } from "../lib/formato";
import { ehApostada, valorDoBolo } from "../lib/jogo";
import type { Acerto, Partida } from "../tipos";

export function Historico({ partidas, acertos, nomeDe }: { partidas: Partida[]; acertos: Acerto[]; nomeDe: (id: string) => string }) {
  const [aba, setAba] = useState<"partidas" | "acertos">("partidas");
  const [aberta, setAberta] = useState<string | null>(null);
  const [grupos, setGrupos] = useState<Record<string, boolean>>({});

  const porDia = new Map<string, Partida[]>();
  [...partidas].sort((a, b) => (b.endDate ?? b.date) - (a.endDate ?? a.date)).forEach((m) => {
    const dia = diaPorExtenso(m.endDate ?? m.date);
    porDia.set(dia, [...(porDia.get(dia) ?? []), m]);
  });

  return (
    <div className="p-4 space-y-4">
      <div className="flex gap-2">
        {(["partidas", "acertos"] as const).map((a) => (
          <button key={a} onClick={() => setAba(a)} aria-pressed={aba === a}
            className={`flex-1 py-2.5 rounded-lg text-sm font-bold capitalize ${aba === a ? "bg-red-600 text-white" : "bg-white text-stone-600 shadow-sm"}`}>{a}</button>
        ))}
      </div>

      {aba === "partidas" && (
        <div className="space-y-3">
          {porDia.size === 0 && <p className="text-sm text-stone-500 text-center py-6">Nenhuma partida finalizada ainda.</p>}
          {[...porDia].map(([dia, lista], i) => {
            const aberto = grupos[dia] ?? i === 0;
            return (
              <div key={dia}>
                <button onClick={() => setGrupos((g) => ({ ...g, [dia]: !aberto }))} aria-expanded={aberto} className="w-full flex items-center justify-between py-2.5">
                  <span className="text-xs font-bold text-stone-600 uppercase tracking-wider">{dia} · {lista.length}</span>
                  {aberto ? <ChevronUp size={15} className="text-stone-500" /> : <ChevronDown size={15} className="text-stone-500" />}
                </button>
                {aberto && (
                  <div className="space-y-2">
                    {lista.map((m) => (
                      <div key={m.id} className="bg-white rounded-xl p-3 shadow-sm">
                        <button onClick={() => setAberta(aberta === m.id ? null : m.id)} aria-expanded={aberta === m.id} className="w-full flex items-center justify-between gap-2 text-left">
                          <span className="min-w-0">
                            <span className="block text-sm font-bold truncate"><Trophy size={14} className="inline text-red-600 mr-1" />{m.winnerId ? nomeDe(m.winnerId) : "Sem vencedor"}</span>
                            <span className="block text-xs text-stone-500">{hora(m.endDate ?? m.date)} · {ehApostada(m) ? dinheiro(valorDoBolo(m)) : "Sem aposta"} · {m.participants.length} jogadores · {m.rounds.length} {m.rounds.length === 1 ? "rodada" : "rodadas"}</span>
                          </span>
                          {aberta === m.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                        </button>
                        {aberta === m.id && (
                          <div className="mt-3 pt-3 border-t border-stone-100 space-y-1">
                            {[...m.participants].sort((a, b) => a.score - b.score).map((p) => (
                              <div key={p.playerId} className="flex justify-between gap-3 text-xs">
                                <span className={`truncate ${p.playerId === m.winnerId ? "text-red-600 font-bold" : "text-stone-600"}`}>{nomeDe(p.playerId)}</span>
                                <span className="text-stone-500 whitespace-nowrap">{p.score} pts</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {aba === "acertos" && (
        <div className="space-y-2">
          {acertos.length === 0 && <p className="text-sm text-stone-500 text-center py-6">Nenhum acerto de contas realizado ainda.</p>}
          {[...acertos].sort((a, b) => b.date - a.date).map((s) => (
            <div key={s.id} className="bg-white rounded-xl p-3 shadow-sm">
              <p className="text-xs text-stone-500 mb-2">{diaPorExtenso(s.date)} às {hora(s.date)}</p>
              {s.transactions.length === 0 && <p className="text-sm text-stone-500">Nenhuma transferência necessária.</p>}
              {s.transactions.map((t, i) => (
                <p key={i} className="text-sm text-stone-500">
                  <span className="text-red-600 font-semibold">{nomeDe(t.from)}</span> paga <span className="text-green-700 font-bold">{dinheiro(t.amount)}</span> para <span className="font-semibold text-stone-900">{nomeDe(t.to)}</span>
                </p>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
