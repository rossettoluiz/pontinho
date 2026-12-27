import { totalDeQuadrados } from "../lib/jogo";

/** Um quadradinho por rodada: vermelho quando termina, contornado na rodada atual. */
export function Quadradinhos({ feitas }: { feitas: number }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="img" aria-label={`${feitas} rodadas encerradas`}>
      {Array.from({ length: totalDeQuadrados(feitas) }, (_, i) => (
        <span
          key={i} data-quadrado={i < feitas ? "feita" : i === feitas ? "atual" : "livre"}
          className={`w-7 h-7 rounded-md flex items-center justify-center text-xs font-extrabold tabular-nums border-2 transition-colors ${
            i < feitas ? "bg-red-600 border-red-600 text-white"
              : i === feitas ? "border-white text-white" : "border-white/20 text-white/40"}`}
        >
          {i + 1}
        </span>
      ))}
    </div>
  );
}
