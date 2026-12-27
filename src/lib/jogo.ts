// Regras do Pontinho em funções puras: recebem uma partida e devolvem outra.
// Nada aqui mexe na tela, por isso dá para testar tudo com `npm test`.
import type { Lancamento, Partida, Participante, Saldo, Transferencia } from "../tipos.ts";

export const LIMITE_PONTOS = 100;
export const QUADRADOS_MINIMOS = 5;

export function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function ehApostada(partida: Partida): boolean {
  return partida.hasBet !== false;
}

export function valorDoBolo(partida: Partida): number {
  return ehApostada(partida) ? partida.betValue * partida.participants.length : 0;
}

export function criarPartida(
  ids: string[],
  aposta: { apostada: boolean; valor: number },
  dealerId?: string,
): Partida {
  return {
    id: uid(),
    date: Date.now(),
    hasBet: aposta.apostada,
    betValue: aposta.apostada ? aposta.valor : 0,
    status: "active",
    dealerId: dealerId ?? ids[0],
    participants: ids.map((playerId) => ({ playerId, score: 0, eliminated: false, lateEntry: false })),
    rounds: [],
  };
}

export function emJogo(partida: Partida): Participante[] {
  return partida.participants.filter((p) => !p.eliminated);
}

/** Quem vem depois de `id` na ordem da mesa, pulando os eliminados. */
export function proximoNaMesa(participantes: Participante[], id: string): string | undefined {
  const inicio = participantes.findIndex((p) => p.playerId === id);
  for (let passo = 1; passo <= participantes.length; passo++) {
    const p = participantes[(inicio + passo) % participantes.length];
    if (!p.eliminated) return p.playerId;
  }
  return undefined;
}

/** Quem embaralha a rodada atual. Partidas antigas não guardavam isso, então é calculado. */
export function quemEmbaralha(partida: Partida): string | undefined {
  const ativos = emJogo(partida);
  if (partida.dealerId) {
    if (ativos.some((p) => p.playerId === partida.dealerId)) return partida.dealerId;
    return proximoNaMesa(partida.participants, partida.dealerId);
  }
  return ativos.length ? ativos[partida.rounds.length % ativos.length].playerId : undefined;
}

export type ResultadoRodada = { partida: Partida; eliminados: { playerId: string; score: number }[] };

export function registrarRodada(
  partida: Partida,
  pontos: Record<string, number>,
  bateuId: string,
): ResultadoRodada {
  const dealerId = quemEmbaralha(partida);
  const eliminados: ResultadoRodada["eliminados"] = [];
  const scores: Record<string, number> = {};

  const participants = partida.participants.map((p) => {
    if (p.eliminated || !(p.playerId in pontos)) return p;
    const feitos = p.playerId === bateuId ? 0 : pontos[p.playerId];
    scores[p.playerId] = feitos;
    const score = p.score + feitos;
    const eliminated = score > LIMITE_PONTOS;
    if (eliminated) eliminados.push({ playerId: p.playerId, score });
    return { ...p, score, eliminated };
  });

  const rodada = {
    id: uid(), number: partida.rounds.length + 1, scores, date: Date.now(), winnerId: bateuId, dealerId,
  };
  const nova: Partida = {
    ...partida,
    participants,
    rounds: [...partida.rounds, rodada],
    dealerId: dealerId && proximoNaMesa(participants, dealerId),
  };

  const restantes = emJogo(nova);
  if (restantes.length <= 1) {
    nova.status = "finished";
    nova.winnerId = restantes[0]?.playerId ?? null;
    nova.endDate = Date.now();
  }
  return { partida: nova, eliminados };
}

/** Volta a partida para antes da última rodada (usado para corrigir pontos errados). */
export function desfazerUltimaRodada(partida: Partida): Partida {
  const ultima = partida.rounds.at(-1);
  if (!ultima) return partida;
  const rounds = partida.rounds.slice(0, -1);
  const participants = partida.participants.map((p) => {
    if (!(p.playerId in ultima.scores)) return p;
    return { ...p, score: p.score - (Number(ultima.scores[p.playerId]) || 0), eliminated: false };
  });
  const base: Partida = { ...partida, participants, rounds, status: "active", dealerId: ultima.dealerId };
  delete base.winnerId;
  delete base.endDate;
  return base;
}

/** Troca a ordem de quem está em jogo. Eliminados ficam onde estavam. */
export function reordenar(partida: Partida, idsEmJogo: string[]): Partida {
  const porId = new Map(partida.participants.map((p) => [p.playerId, p]));
  // Guarda quem embaralha antes de mexer: a ordem muda, a vez não.
  const dealerId = quemEmbaralha(partida);
  let i = 0;
  return {
    ...partida,
    dealerId,
    participants: partida.participants.map((p) => (p.eliminated ? p : porId.get(idsEmJogo[i++]) ?? p)),
  };
}

/** Mesma roda de jogadores, começando por quem venceu (é quem embaralha a próxima partida). */
export function ordemAPartirDoVencedor(partida: Partida): string[] {
  const ids = partida.participants.map((p) => p.playerId);
  const i = Math.max(0, ids.indexOf(partida.winnerId ?? ""));
  return [...ids.slice(i), ...ids.slice(0, i)];
}

export function pontuacaoDeEntrada(partida: Partida): number {
  return Math.max(0, ...emJogo(partida).map((p) => p.score));
}

export function entrarNaPartida(partida: Partida, playerId: string): Partida {
  if (partida.participants.some((p) => p.playerId === playerId)) return partida;
  return {
    ...partida,
    dealerId: quemEmbaralha(partida),
    participants: [...partida.participants, {
      playerId, score: pontuacaoDeEntrada(partida), eliminated: false, lateEntry: true,
      joinedAtRound: partida.rounds.length,
    }],
  };
}

/** Quanto cada um ganhou ou deve na partida. Sem aposta, não gera nada. */
export function lancamentosDaPartida(partida: Partida): Lancamento[] {
  if (partida.status !== "finished" || !partida.winnerId || !ehApostada(partida) || partida.betValue <= 0) return [];
  const n = partida.participants.length;
  return partida.participants.map((p) => ({
    id: uid(), matchId: partida.id, playerId: p.playerId, settled: false,
    amount: p.playerId === partida.winnerId ? partida.betValue * (n - 1) : -partida.betValue,
  }));
}

export function historicoDoJogador(partida: Partida, playerId: string) {
  return partida.rounds.flatMap((r, i) =>
    r.scores[playerId] === undefined
      ? []
      : [{ numero: i + 1, pontos: Number(r.scores[playerId]) || 0, bateu: r.winnerId === playerId }]);
}

/** Quantos quadradinhos mostrar: no mínimo 5, e sempre um livre para a rodada atual. */
export function totalDeQuadrados(rodadasFeitas: number): number {
  return Math.max(QUADRADOS_MINIMOS, rodadasFeitas + 1);
}

export function calcularSaldos(ledger: Lancamento[]): Saldo[] {
  const mapa = new Map<string, number>();
  for (const l of ledger) if (!l.settled) mapa.set(l.playerId, (mapa.get(l.playerId) ?? 0) + l.amount);
  return [...mapa].map(([playerId, amount]) => ({ playerId, amount }));
}

/** Menor caminho para zerar as contas entre todos. */
export function calcularTransferencias(saldos: Saldo[]): Transferencia[] {
  const credores = saldos.filter((s) => s.amount > 0.005).map((s) => ({ ...s })).sort((a, b) => b.amount - a.amount);
  const devedores = saldos.filter((s) => s.amount < -0.005).map((s) => ({ ...s, amount: -s.amount })).sort((a, b) => b.amount - a.amount);
  const lista: Transferencia[] = [];
  let i = 0, j = 0;
  while (i < devedores.length && j < credores.length) {
    const d = devedores[i], c = credores[j];
    const valor = Math.min(d.amount, c.amount);
    lista.push({ from: d.playerId, to: c.playerId, amount: Math.round(valor * 100) / 100 });
    d.amount -= valor;
    c.amount -= valor;
    if (d.amount < 0.01) i++;
    if (c.amount < 0.01) j++;
  }
  return lista;
}
