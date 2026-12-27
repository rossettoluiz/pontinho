import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Abas } from "../componentes/Painel";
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
    <div className="px-4 pt-3 base-segura">
      <Abas className="vidro mb-3" opcoes={[{ valor: "partidas", texto: "Partidas" }, { valor: "acertos", texto: "Acertos" }]} atual={aba} onMudar={setAba} />

      {aba === "partidas" && (
        <>
          {porDia.size === 0 && <p className="text-xl text-center py-8">Nenhuma partida finalizada ainda.</p>}
          {[...porDia].map(([dia, lista], i) => {
            // Os dois dias mais recentes já vêm abertos.
            const aberto = grupos[dia] ?? i < 2;
            return (
              <section key={dia} className="pb-2">
                <button onClick={() => setGrupos((g) => ({ ...g, [dia]: !aberto }))} aria-expanded={aberto} className="w-full min-h-12 flex items-center justify-between text-left">
                  <span className="text-[21px] font-extrabold">{dia}</span>
                  {aberto ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
                </button>
                {aberto && (
                  <div className="space-y-2">
                    {lista.map((m) => <LinhaPartida key={m.id} m={m} nomeDe={nomeDe} aberta={aberta === m.id} onAbrir={() => setAberta(aberta === m.id ? null : m.id)} />)}
                  </div>
                )}
              </section>
            );
          })}
        </>
      )}

      {aba === "acertos" && (
        <div className="space-y-2.5 pt-1">
          {acertos.length === 0 && <p className="text-xl text-center py-8">Nenhum acerto de contas realizado ainda.</p>}
          {[...acertos].sort((a, b) => b.date - a.date).map((s) => (
            <div key={s.id} className="carta rounded-2xl px-[18px] py-3.5">
              <p className="text-[19px] font-extrabold mb-1">{diaPorExtenso(s.date)} às {hora(s.date)}</p>
              {s.transactions.length === 0 && <p className="text-lg">Nenhuma transferência necessária.</p>}
              {s.transactions.map((t, i) => (
                <p key={i} className="flex items-start justify-between gap-3 text-lg leading-snug py-1">
                  <span className="min-w-0 break-words"><strong className="font-bold">{nomeDe(t.from)}</strong> pagou para <strong className="font-bold">{nomeDe(t.to)}</strong></span>
                  <strong className="font-bold tabular-nums whitespace-nowrap">{dinheiro(t.amount)}</strong>
                </p>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function LinhaPartida({ m, nomeDe, aberta, onAbrir }: { m: Partida; nomeDe: (id: string) => string; aberta: boolean; onAbrir: () => void }) {
  return (
    <div className="carta rounded-2xl">
      <button onClick={onAbrir} aria-expanded={aberta} className="w-full min-h-[74px] pl-[18px] pr-3 py-2 flex items-center gap-2 text-left">
        <span className="flex-1 min-w-0">
          <span className="block text-[21px] leading-tight font-bold break-words">{m.winnerId ? `${nomeDe(m.winnerId)} venceu` : "Sem vencedor"}</span>
          <span className="block text-[17px] text-apoio">{hora(m.endDate ?? m.date)}, {m.rounds.length} {m.rounds.length === 1 ? "rodada" : "rodadas"}</span>
        </span>
        <span className="text-xl font-bold whitespace-nowrap">{ehApostada(m) ? dinheiro(valorDoBolo(m)) : "Sem aposta"}</span>
        {aberta ? <ChevronUp size={22} className="flex-shrink-0" /> : <ChevronDown size={22} className="flex-shrink-0" />}
      </button>
      {aberta && (
        <div className="px-[18px] pb-4 text-[19px]">
          <p className="text-[17px] text-apoio border-t border-linha pt-2.5 pb-1">{m.participants.length} jogadores</p>
          {[...m.participants].sort((a, b) => Number(b.playerId === m.winnerId) - Number(a.playerId === m.winnerId) || a.score - b.score).map((p) => (
            <div key={p.playerId} className={`flex justify-between gap-3 py-1 ${p.playerId === m.winnerId ? "font-extrabold text-ganho" : ""}`}>
              <span className="truncate">{nomeDe(p.playerId)}</span>
              <span className="tabular-nums">{p.score}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
