import { totalDeQuadrados } from "../lib/jogo";

/** Um quadradinho por rodada: vermelho quando termina, contornado na rodada atual. */
export function Quadradinhos({ feitas }: { feitas: number }) {
  return (
    <div className="flex flex-wrap gap-2" role="img" aria-label={`${feitas} rodadas encerradas`}>
      {Array.from({ length: totalDeQuadrados(feitas) }, (_, i) => (
        <span
          key={i} data-quadrado={i < feitas ? "feita" : i === feitas ? "atual" : "livre"}
          className={`w-[38px] h-[38px] rounded-xl flex items-center justify-center text-lg font-bold tabular-nums border-2 transition-colors ${
            i < feitas ? "bg-marca border-marca text-white"
              : i === feitas ? "border-feltro-tinta text-feltro-tinta" : "border-feltro-tinta/35 text-feltro-tinta/75"}`}
        >
          {i + 1}
        </span>
      ))}
    </div>
  );
}
