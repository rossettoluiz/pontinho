export type Jogador = {
  id: string;
  name: string;
  pix: string;
  /** Jogador excluído da lista: continua guardado para o histórico não perder o nome. */
  removed?: boolean;
};

export type Participante = {
  playerId: string;
  score: number;
  eliminated: boolean;
  lateEntry: boolean;
  joinedAtRound?: number;
};

export type Rodada = {
  id: string;
  number: number;
  /** Pontos feitos na rodada, por jogador. Partidas antigas guardaram como texto. */
  scores: Record<string, number | string>;
  date: number;
  winnerId?: string;
  dealerId?: string;
};

export type Partida = {
  id: string;
  date: number;
  endDate?: number;
  betValue: number;
  /** Ausente nas partidas antigas, que eram sempre apostadas. */
  hasBet?: boolean;
  status: "active" | "finished";
  winnerId?: string | null;
  /** Quem embaralha a rodada atual. */
  dealerId?: string;
  /** A ordem desta lista é a ordem dos jogadores na mesa. */
  participants: Participante[];
  rounds: Rodada[];
};

export type Lancamento = {
  id: string;
  matchId: string;
  playerId: string;
  amount: number;
  settled: boolean;
  settlementId?: string;
};

export type Transferencia = { from: string; to: string; amount: number };
export type Acerto = { id: string; date: number; transactions: Transferencia[] };
export type Saldo = { playerId: string; amount: number };

export type Dados = {
  players: Jogador[];
  matches: Partida[];
  ledger: Lancamento[];
  settlements: Acerto[];
  lastBetValue: number;
  lastHasBet: boolean;
};
