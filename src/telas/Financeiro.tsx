import { dinheiro } from "../lib/formato";
import type { Saldo } from "../tipos";

export function Financeiro({ saldos, nomeDe, onAcertar }: { saldos: Saldo[]; nomeDe: (id: string) => string; onAcertar: () => void }) {
  const ordenados = [...saldos].sort((a, b) => b.amount - a.amount);
  return (
    <div className="min-h-full flex flex-col">
      <div className="flex-1 px-4 pt-3 pb-4 space-y-2">
        {ordenados.length === 0 && <p className="text-xl text-center py-8">Tudo certo: não há saldos pendentes.</p>}
        {ordenados.map((s) => {
          const zero = Math.abs(s.amount) < 0.005;
          const recebe = s.amount > 0;
          return (
            <div key={s.playerId} className="carta flex items-center justify-between gap-3 rounded-2xl px-[18px] py-2 min-h-16">
              <span className="text-[22px] font-bold truncate">{nomeDe(s.playerId)}</span>
              <span className="text-right leading-tight">
                <span className={`block text-2xl leading-tight font-extrabold tabular-nums whitespace-nowrap ${zero ? "" : recebe ? "text-ganho" : "text-alerta"}`}>{dinheiro(zero ? 0 : Math.abs(s.amount))}</span>
                <span className="block text-[17px] font-semibold text-apoio">{zero ? "em dia" : recebe ? "recebe" : "paga"}</span>
              </span>
            </div>
          );
        })}
      </div>
      {ordenados.length > 0 && (
        <div className="sticky bottom-0 rodape-feltro px-4 pt-6 base-segura">
          <button onClick={onAcertar} className="principal">Acertar contas</button>
        </div>
      )}
    </div>
  );
}
