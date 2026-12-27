import type { ReactNode } from "react";
import { Shuffle } from "lucide-react";
import { FundoDeFeltro, Naipe } from "../componentes/Naipe";
import { dinheiro } from "../lib/formato";
import { ehApostada, valorDoBolo } from "../lib/jogo";
import type { TipoNaipe } from "../lib/naipes";
import type { Partida } from "../tipos";

/** Tela cheia de aviso: uma carta grande no meio e os botões embaixo. */
function TelaDeCarta({ camada, naipe, carta, abaixo, botoes }: {
  camada: string; naipe: TipoNaipe; carta: ReactNode; abaixo?: ReactNode; botoes: ReactNode;
}) {
  return (
    <div className={`fixed inset-0 ${camada} isolate overflow-hidden text-feltro-tinta`} role="dialog" aria-modal="true">
      <FundoDeFeltro />
      <div className="h-full overflow-y-auto">
        <div className="min-h-full max-w-md mx-auto flex flex-col px-4 topo-seguro base-segura">
          <div className="flex-1 flex flex-col items-center justify-center py-5 baixa:py-3">
            <div className="carta relative w-full max-w-[300px] rounded-[22px] px-5 py-14 baixa:py-10 text-center">
              <Naipe tipo={naipe} tamanho={30} className="absolute left-4 top-3.5" />
              {carta}
              <Naipe tipo={naipe} tamanho={30} className="absolute right-4 bottom-3.5 rotate-180" />
            </div>
            {abaixo}
          </div>
          <div className="space-y-2.5">{botoes}</div>
        </div>
      </div>
    </div>
  );
}

export function Eliminado({ nome, pontos, naipe, posicao, total, onContinuar }: {
  nome: string; pontos: number; naipe: TipoNaipe; posicao: number; total: number; onContinuar: () => void;
}) {
  return (
    <TelaDeCarta camada="z-30" naipe={naipe}
      carta={<>
        <p className="text-[25px] font-extrabold text-alerta">Eliminado!</p>
        <p className="text-[42px] leading-tight font-extrabold mt-1 break-words">{nome}</p>
        <p className="text-[21px] mt-3">saiu com</p>
        {/* Riscado de vermelho, como o 100 da logo. */}
        <p className="relative text-[108px] leading-none font-extrabold tabular-nums">
          {pontos}
          <svg aria-hidden="true" viewBox="0 0 250 110" className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
            <path d="M10 92C70 74 140 52 196 34c20-6 32-12 42-24" fill="none" stroke="#e9181f" strokeWidth="13" strokeLinecap="round" />
          </svg>
        </p>
        <p className="text-[21px]">pontos</p>
      </>}
      abaixo={total > 1 && <p className="text-xl font-semibold mt-6">{posicao} de {total} eliminados nesta rodada</p>}
      botoes={<button onClick={onContinuar} className="principal">{posicao < total ? "Próximo" : "Continuar"}</button>} />
  );
}

export function RodadaEncerrada({ numero, bateu, embaralha, naipe, onContinuar, onTrocar }: {
  numero: number; bateu: string; embaralha: string; naipe: TipoNaipe; onContinuar: () => void; onTrocar: () => void;
}) {
  return (
    <TelaDeCarta camada="z-[15]" naipe={naipe}
      carta={<>
        <span className="w-[88px] h-[88px] rounded-full bg-marca text-white flex items-center justify-center mx-auto"><Shuffle size={46} /></span>
        <p className="text-[21px] mt-6">Agora quem embaralha é</p>
        <p className="text-[42px] leading-tight font-extrabold mt-1 break-words">{embaralha}</p>
      </>}
      abaixo={<p className="text-[21px] text-center mt-6">Rodada {numero} encerrada. <strong className="font-bold">{bateu}</strong> bateu.</p>}
      botoes={<>
        <button onClick={onContinuar} className="principal">Ir para a rodada {numero + 1}</button>
        <button onClick={onTrocar} className="vidro secundario">Trocar quem embaralha</button>
      </>} />
  );
}

export function Vencedor({ partida, nome, naipe, onDeNovo, onMudar, onAcertar, onCorrigir, onSair }: {
  partida: Partida; nome: string; naipe: TipoNaipe;
  onDeNovo: () => void; onMudar: () => void; onAcertar: () => void; onCorrigir: () => void; onSair: () => void;
}) {
  const pontos = partida.participants.find((p) => p.playerId === partida.winnerId)?.score ?? 0;
  const link = "min-h-12 px-2 text-[19px] font-bold underline underline-offset-4";
  return (
    <TelaDeCarta camada="z-[15]" naipe={naipe}
      carta={<>
        {partida.winnerId && <p className="text-[25px] font-extrabold text-ganho">Venceu!</p>}
        <p className="text-[46px] leading-tight font-extrabold break-words">{nome}</p>
        <Naipe tipo={naipe} tamanho={78} className="mx-auto my-3 baixa:hidden" />
        {/* Se todos estouraram juntos, não há vencedor nem bolo para levar. */}
        {partida.winnerId && (ehApostada(partida) ? (
          <>
            <p className="text-[21px]">leva o bolo de</p>
            <p className="text-[40px] leading-tight font-extrabold tabular-nums whitespace-nowrap">{dinheiro(valorDoBolo(partida))}</p>
          </>
        ) : (
          <>
            <p className="text-[21px]">venceu com</p>
            <p className="text-[40px] leading-tight font-extrabold tabular-nums">{pontos} {pontos === 1 ? "ponto" : "pontos"}</p>
          </>
        ))}
      </>}
      botoes={<>
        <button onClick={onDeNovo} className="principal">Jogar de novo</button>
        {ehApostada(partida) && <button onClick={onAcertar} className="vidro secundario">Acertar as contas</button>}
        <button onClick={onMudar} className="vidro secundario">Mudar jogadores ou aposta</button>
        <div className="flex justify-between">
          <button onClick={onCorrigir} className={link}>Corrigir rodada</button>
          <button onClick={onSair} className={link}>Ir para o início</button>
        </div>
      </>} />
  );
}
