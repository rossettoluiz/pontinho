import type { Partida } from "../tipos";

export type TipoNaipe = "paus" | "copas" | "espadas" | "ouros";
const NAIPES: TipoNaipe[] = ["paus", "copas", "espadas", "ouros"];

/** Naipe de cada jogador. Não depende da ordem da mesa: arrastar um nome não troca o naipe. */
export function naipeDoJogador(partida: Partida, playerId: string): TipoNaipe {
  const ids = partida.participants.map((p) => p.playerId).sort();
  return NAIPES[Math.max(0, ids.indexOf(playerId)) % NAIPES.length];
}
