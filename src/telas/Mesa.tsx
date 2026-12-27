import { useState, type ReactNode } from "react";
import { Shuffle } from "lucide-react";
import { ListaArrastavel } from "../componentes/ListaArrastavel";
import { Naipe } from "../componentes/Naipe";
import { Quadradinhos } from "../componentes/Quadradinhos";
import { faixaDePontos } from "../lib/formato";
import { emJogo, historicoDoJogador, quemEmbaralha } from "../lib/jogo";
import { naipeDoJogador } from "../lib/naipes";
import type { Participante, Partida } from "../tipos";

export function Mesa({ partida, nomeDe, onRegistrar, onTrocarVez, onReordenar }: {
  partida: Partida; nomeDe: (id: string) => string;
  onRegistrar: () => void; onTrocarVez: () => void; onReordenar: (ids: string[]) => void;
}) {
  const [abertos, setAbertos] = useState<Record<string, boolean>>({});

  const feitas = partida.rounds.length;
  const vez = quemEmbaralha(partida);
  const ativos = emJogo(partida);
  const eliminados = partida.participants.filter((p) => p.eliminated).sort((a, b) => a.score - b.score);

  const linha = (p: Participante, alca?: ReactNode) => (
    <Linha partida={partida} p={p} nome={nomeDe(p.playerId)} alca={alca} embaralha={p.playerId === vez}
      aberto={!!abertos[p.playerId]} onAbrir={() => setAbertos((s) => ({ ...s, [p.playerId]: !s[p.playerId] }))} />
  );

  return (
    <div className="min-h-full flex flex-col">
      <div className="flex-1 px-4 pt-2 pb-2 space-y-3.5">
        <Quadradinhos feitas={feitas} />
        {vez && (
          <button onClick={onTrocarVez} className="vidro w-full rounded-full pl-4 pr-5 min-h-14 flex items-center gap-3 max-[350px]:gap-2 text-left text-xl max-[350px]:text-lg">
            <Shuffle size={25} className="flex-shrink-0" />
            <span className="flex-1 min-w-0 truncate">Embaralha: <strong className="font-bold">{nomeDe(vez)}</strong></span>
            <span className="text-lg font-bold underline underline-offset-4">Trocar</span>
          </button>
        )}
        <ListaArrastavel ids={ativos.map((p) => p.playerId)} nomeDe={nomeDe} onReordenar={onReordenar}>
          {(id, alca) => linha(ativos.find((p) => p.playerId === id)!, alca)}
        </ListaArrastavel>
        {eliminados.length > 0 && (
          <div className="space-y-2">{eliminados.map((p) => <div key={p.playerId}>{linha(p)}</div>)}</div>
        )}
      </div>

      <div className="sticky bottom-0 z-[5] rodape-feltro px-4 pt-6 base-segura">
        <button onClick={onRegistrar} className="principal">Registrar rodada {feitas + 1}</button>
      </div>
    </div>
  );
}

function Linha({ partida, p, nome, alca, embaralha, aberto, onAbrir }: {
  partida: Partida; p: Participante; nome: string; alca?: ReactNode; embaralha: boolean; aberto: boolean; onAbrir: () => void;
}) {
  const faixa = faixaDePontos(p.score);
  const fora = p.eliminated;
  const historico = aberto ? historicoDoJogador(partida, p.playerId) : [];
  return (
    <div className={`rounded-2xl ${fora ? "bg-white/75 text-[#3c3f45]" : "carta"}`}>
      <div className="flex items-stretch">
        {alca}
        <button onClick={onAbrir} aria-expanded={aberto} className={`flex-1 min-w-0 flex items-center gap-3 pr-4 text-left ${fora ? "min-h-16 pl-4" : "min-h-[74px]"}`}>
          {!fora && <Naipe tipo={naipeDoJogador(partida, p.playerId)} tamanho={26} />}
          <span className="flex-1 min-w-0">
            <span className="flex items-center gap-2">
              <span className={`text-[23px] leading-tight font-bold truncate ${fora ? "line-through decoration-[3px] decoration-marca" : ""}`}>{nome}</span>
              {embaralha && <Shuffle size={21} className="flex-shrink-0" aria-label="embaralha" />}
            </span>
            <span className={`block text-lg leading-tight font-semibold ${fora ? "" : faixa.texto}`}>
              {fora ? "Eliminado" : faixa.rotulo}{p.lateEntry && <span className="text-apoio font-medium">, entrou depois</span>}
            </span>
          </span>
          <span className={`font-extrabold tabular-nums leading-none ${fora ? "text-[32px]" : `text-[40px] ${faixa.texto}`}`}>{p.score}</span>
        </button>
      </div>
      {aberto && (
        <div className={`pr-5 pb-3.5 text-[19px] ${fora ? "pl-4" : "pl-11"}`}>
          {historico.length === 0 && <p className="text-apoio">Ainda sem rodadas registradas.</p>}
          {historico.map((h) => (
            <div key={h.numero} className="flex justify-between py-1">
              <span>Rodada {h.numero}</span>
              <span className={`font-bold tabular-nums ${h.bateu ? "text-ganho" : ""}`}>{h.bateu ? "Bateu" : `+${h.pontos}`}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
