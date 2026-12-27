import type { TipoNaipe } from "../lib/naipes";

const DESENHO: Record<TipoNaipe, string> = {
  copas: "M12 21C5 15.5 2 12 2 8a5 5 0 0 1 10-1.5A5 5 0 0 1 22 8c0 4-3 7.5-10 13z",
  espadas: "M12 2C7 7.5 3 10.5 3 14.5a4.5 4.5 0 0 0 8 2.8c-.2 2-.9 3.4-2.5 4.7h7c-1.6-1.3-2.3-2.7-2.5-4.7a4.5 4.5 0 0 0 8-2.8C21 10.5 17 7.5 12 2z",
  ouros: "M12 2l8 10-8 10-8-10z",
  paus: "M12 2a4.5 4.5 0 0 0-3.6 7.2A4.5 4.5 0 1 0 11 16.6c-.2 2.2-.9 3.9-2.5 5.4h7c-1.6-1.5-2.3-3.2-2.5-5.4a4.5 4.5 0 1 0 2.6-7.4A4.5 4.5 0 0 0 12 2z",
};

const corDoNaipe = (tipo: TipoNaipe) => (tipo === "copas" || tipo === "ouros" ? "#d20f17" : "#17181b");

export function Naipe({ tipo, tamanho = 24, cor, className = "" }: { tipo: TipoNaipe; tamanho?: number; cor?: string; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={tamanho} height={tamanho} className={`flex-shrink-0 ${className}`}>
      <path fill={cor ?? corDoNaipe(tipo)} d={DESENHO[tipo]} />
    </svg>
  );
}

/** Naipes grandes ao fundo da mesa. Quem usa precisa ser `relative isolate overflow-hidden`. */
export function FundoDeFeltro() {
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10 bg-feltro overflow-hidden pointer-events-none">
      <Naipe tipo="espadas" tamanho={300} cor="var(--color-feltro-claro)" className="absolute -right-24 -top-16 rotate-[18deg]" />
      <Naipe tipo="paus" tamanho={320} cor="var(--color-feltro-claro)" className="absolute -left-32 -bottom-2 -rotate-[14deg]" />
    </div>
  );
}

/** Três ases abertos em leque, da tela inicial. */
export function Leque({ className }: { className?: string }) {
  const ases: [TipoNaipe, number, number, number][] = [["paus", -17, 30, 26], ["copas", 0, 110, 6], ["espadas", 17, 190, 26]];
  return (
    <svg aria-hidden="true" viewBox="0 0 358 240" className={`overflow-visible ${className ?? ""}`}>
      {ases.map(([tipo, giro, x, y]) => (
        <g key={tipo} transform={`rotate(${giro} ${x + 69} ${y + 97})`} style={{ filter: "drop-shadow(0 8px 9px rgb(0 40 20 / 0.28))" }}>
          <rect x={x} y={y} width="138" height="194" rx="14" fill="#fff" />
          <text x={x + 12} y={y + 32} fontSize="27" fontWeight="800" fill={corDoNaipe(tipo)}>A</text>
          <svg x={x + 11} y={y + 38} width="20" height="20" viewBox="0 0 24 24"><path fill={corDoNaipe(tipo)} d={DESENHO[tipo]} /></svg>
          <svg x={x + 34} y={y + 62} width="70" height="70" viewBox="0 0 24 24"><path fill={corDoNaipe(tipo)} d={DESENHO[tipo]} /></svg>
        </g>
      ))}
    </svg>
  );
}
