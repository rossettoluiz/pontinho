import { ArrowRightLeft } from "lucide-react";
import { dinheiro } from "../lib/formato";
import type { Saldo } from "../tipos";

export function Financeiro({ saldos, nomeDe, onAcertar }: { saldos: Saldo[]; nomeDe: (id: string) => string; onAcertar: () => void }) {
  const ordenados = [...saldos].sort((a, b) => b.amount - a.amount);
  return (
    <div className="p-4 space-y-4">
      {ordenados.length === 0 && <p className="text-sm text-stone-500 text-center py-6">Tudo certo: não há saldos pendentes.</p>}
      <div className="space-y-2">
        {ordenados.map((s) => {
          const zero = Math.abs(s.amount) < 0.005;
          return (
            <div key={s.playerId} className="flex items-center justify-between gap-3 bg-white rounded-xl p-3 shadow-sm">
              <span className="text-sm font-bold truncate">{nomeDe(s.playerId)}</span>
              <span className={`font-extrabold text-sm tabular-nums whitespace-nowrap ${zero ? "text-stone-500" : s.amount > 0 ? "text-green-700" : "text-red-600"}`}>
                {!zero && s.amount > 0 ? "+" : ""}{dinheiro(s.amount)}
              </span>
            </div>
          );
        })}
      </div>
      <button onClick={onAcertar} disabled={ordenados.length === 0}
        className="w-full bg-red-600 disabled:bg-stone-300 disabled:text-stone-500 text-white font-extrabold py-3.5 rounded-2xl flex items-center justify-center gap-2">
        <ArrowRightLeft size={18} /> Acertar contas
      </button>
    </div>
  );
}
