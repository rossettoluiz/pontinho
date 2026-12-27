import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ChevronLeft } from "lucide-react";
import { limparRascunho, useDados, type Rascunho } from "./lib/armazenamento";
import {
  calcularSaldos, calcularTransferencias, criarPartida, desfazerUltimaRodada, ehApostada, emJogo, entrarNaPartida,
  lancamentosDaPartida, ordemAPartirDoVencedor, quemEmbaralha, registrarRodada, reordenar, uid,
} from "./lib/jogo";
import type { Partida, Transferencia } from "./tipos";
import { Eliminado, RodadaEncerrada, Vencedor } from "./telas/Avisos";
import { Financeiro } from "./telas/Financeiro";
import { Historico } from "./telas/Historico";
import { Inicio } from "./telas/Inicio";
import { Jogadores } from "./telas/Jogadores";
import { LancarRodada } from "./telas/LancarRodada";
import { Mesa } from "./telas/Mesa";
import { NovaPartida, type Preparo } from "./telas/NovaPartida";
import { PainelAcerto, PainelDescartar, PainelEntrada, PainelVez } from "./telas/Paineis";

// As regras têm um leitor de texto pesado: carregam logo depois da tela inicial, sem atrasá-la.
const carregarRegras = () => import("./telas/Regras");
const Regras = lazy(() => carregarRegras().then((m) => ({ default: m.Regras })));
const Faq = lazy(() => carregarRegras().then((m) => ({ default: m.Faq })));

const TITULOS = {
  inicio: "", nova: "Nova partida", mesa: "Partida em andamento", jogadores: "Jogadores",
  financeiro: "Financeiro", historico: "Histórico", regras: "Regras do jogo", faq: "Perguntas Frequentes",
};
type Tela = keyof typeof TITULOS;
type PainelAberto = "rodada" | "corrigir" | "vez" | "entrada" | "descartar" | null;

export default function App() {
  const { dados, atualizar, falhaAoSalvar } = useDados();

  // Navegação em pilha: "voltar" sempre leva para a tela de onde a pessoa veio.
  const [pilha, setPilha] = useState<Tela[]>(["inicio"]);
  const tela = pilha[pilha.length - 1];
  const abrir = (t: Tela) => setPilha((p) => [...p, t]);
  const irPara = (t: Tela) => setPilha(t === "inicio" ? ["inicio"] : ["inicio", t]);
  const voltar = () => setPilha((p) => (p.length > 1 ? p.slice(0, -1) : p));

  const [preparo, setPreparo] = useState<Preparo>({ ids: [], apostada: true, valor: "" });
  const [painel, setPainel] = useState<PainelAberto>(null);
  const [acerto, setAcerto] = useState<Transferencia[] | null>(null);
  const [eliminados, setEliminados] = useState<{ playerId: string; score: number }[]>([]);
  const [eliminadoAtual, setEliminadoAtual] = useState(0);
  const [encerrada, setEncerrada] = useState(false);
  const [terminadaId, setTerminadaId] = useState<string | null>(null);

  const rolagem = useRef<HTMLDivElement>(null);
  useEffect(() => { rolagem.current?.scrollTo(0, 0); }, [tela]);

  useEffect(() => {
    const t = setTimeout(() => carregarRegras().catch(() => {}), 1500);
    return () => clearTimeout(t);
  }, []);

  const partida = dados.matches.find((m) => m.status === "active");
  const terminada = dados.matches.find((m) => m.id === terminadaId && m.status === "finished");
  const jogadores = dados.players.filter((p) => !p.removed);
  const saldos = calcularSaldos(dados.ledger);
  const nomeDe = (id: string) => dados.players.find((p) => p.id === id)?.name ?? "Jogador removido";
  const pixDe = (id: string) => dados.players.find((p) => p.id === id)?.pix ?? "";

  const mudarPartida = (mudar: (m: Partida) => Partida) =>
    atualizar((d) => ({ ...d, matches: d.matches.map((m) => (m.status === "active" ? mudar(m) : m)) }));

  function prepararNova(base?: Partida) {
    setPreparo({
      ids: base ? ordemAPartirDoVencedor(base) : [],
      apostada: base ? ehApostada(base) : dados.lastHasBet,
      valor: base && ehApostada(base) ? String(base.betValue).replace(".", ",") : "",
    });
    setTerminadaId(null);
    irPara("nova");
  }

  function comecar(ids: string[], aposta: { apostada: boolean; valor: number }, dealerId?: string) {
    atualizar((d) => ({
      ...d,
      matches: [...d.matches.filter((m) => m.status !== "active"), criarPartida(ids, aposta, dealerId)],
      lastHasBet: aposta.apostada,
      lastBetValue: aposta.apostada ? aposta.valor : d.lastBetValue,
    }));
    limparRascunho();
    setTerminadaId(null);
    setEncerrada(false);
    irPara("mesa");
  }

  /** Salva uma rodada nova ou a correção da última, inclusive se ela tinha encerrado a partida. */
  function salvarRodada(base: Partida, pontos: Record<string, number>, bateuId: string) {
    const r = registrarRodada(base, pontos, bateuId);
    atualizar((d) => ({
      ...d,
      matches: d.matches.map((m) => (m.id === base.id ? r.partida : m)),
      ledger: [...d.ledger.filter((l) => l.matchId !== base.id), ...lancamentosDaPartida(r.partida)],
    }));
    limparRascunho();
    setPainel(null);
    setEliminados(r.eliminados);
    setEliminadoAtual(0);
    const acabou = r.partida.status === "finished";
    setTerminadaId(acabou ? r.partida.id : null);
    setEncerrada(!acabou);
  }

  // Na correção, trabalhamos em cima da partida como ela era antes da última rodada.
  const aCorrigir = painel === "corrigir" ? terminada ?? partida : undefined;
  const base = aCorrigir ? desfazerUltimaRodada(aCorrigir) : painel === "rodada" ? partida : undefined;
  const ultima = aCorrigir?.rounds.at(-1);
  let inicial: Rascunho | undefined;
  if (ultima) {
    const zerados = Object.keys(ultima.scores).filter((id) => !Number(ultima.scores[id]));
    inicial = {
      valores: Object.fromEntries(Object.entries(ultima.scores).map(([id, v]) => [id, String(Number(v) || 0)])),
      bateuId: ultima.winnerId ?? (zerados.length === 1 ? zerados[0] : null),
    };
  }

  const eliminado = eliminados[eliminadoAtual];
  const vez = partida && quemEmbaralha(partida);

  return (
    <div className="tela flex flex-col bg-stone-100 text-stone-900 max-w-md mx-auto overflow-hidden">
      {tela !== "inicio" && (
        <header className="bg-stone-900 px-1 pb-1 topo-seguro flex items-center flex-shrink-0">
          <button onClick={voltar} aria-label="Voltar" className="text-white w-12 h-12 flex items-center justify-center"><ChevronLeft size={24} /></button>
          <h1 className="font-extrabold text-base text-white">{TITULOS[tela]}</h1>
        </header>
      )}
      {falhaAoSalvar && (
        <p role="alert" className="bg-amber-100 text-amber-900 text-sm font-semibold px-4 py-2.5">Não foi possível salvar neste navegador. Se fechar o app agora, os últimos pontos se perdem.</p>
      )}

      <main ref={rolagem} data-rolagem className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain">
        {tela === "inicio" && (
          <Inicio
            jogadores={jogadores.length} partidas={dados.matches.filter((m) => m.status === "finished").length}
            aAcertar={saldos.filter((s) => Math.abs(s.amount) > 0.005).length} temPartida={!!partida}
            onIniciar={() => (partida ? irPara("mesa") : prepararNova())} onJogadores={() => abrir("jogadores")}
            onRegras={() => abrir("regras")} onFinanceiro={() => abrir("financeiro")} onHistorico={() => abrir("historico")}
          />
        )}
        {tela === "nova" && (
          <NovaPartida jogadores={jogadores} ultimoValor={dados.lastBetValue} preparo={preparo} setPreparo={setPreparo}
            onComecar={comecar} onNovoJogador={() => abrir("jogadores")} />
        )}
        {tela === "mesa" && partida && (
          <Mesa key={partida.id} partida={partida} nomeDe={nomeDe}
            onRegistrar={() => setPainel("rodada")} onCorrigir={() => setPainel("corrigir")} onTrocarVez={() => setPainel("vez")}
            onAdicionar={() => setPainel("entrada")} onDescartar={() => setPainel("descartar")}
            onReordenar={(ids) => mudarPartida((m) => reordenar(m, ids))} />
        )}
        {tela === "mesa" && !partida && !terminada && (
          <div className="flex flex-col items-center gap-3 py-20 text-center">
            <p className="text-stone-500 text-sm">Nenhuma partida em andamento</p>
            <button onClick={() => irPara("inicio")} className="text-red-600 font-bold text-sm p-3">Voltar ao início</button>
          </div>
        )}
        {tela === "jogadores" && (
          <Jogadores jogadores={jogadores} emPartida={partida?.participants.map((p) => p.playerId) ?? []}
            onCadastrar={(name, pix) => {
              const novo = { id: uid(), name, pix };
              atualizar((d) => ({ ...d, players: [...d.players, novo] }));
              // Veio da montagem da partida: já entra selecionado.
              if (pilha.includes("nova")) setPreparo((p) => ({ ...p, ids: [...p.ids, novo.id] }));
            }}
            onSalvar={(id, name, pix) => atualizar((d) => ({ ...d, players: d.players.map((p) => (p.id === id ? { ...p, name, pix } : p)) }))}
            onRemover={(id) => atualizar((d) => ({ ...d, players: d.players.map((p) => (p.id === id ? { ...p, removed: true } : p)) }))} />
        )}
        {tela === "financeiro" && <Financeiro saldos={saldos} nomeDe={nomeDe} onAcertar={() => setAcerto(calcularTransferencias(saldos))} />}
        {tela === "historico" && <Historico partidas={dados.matches.filter((m) => m.status === "finished")} acertos={dados.settlements} nomeDe={nomeDe} />}
        <Suspense fallback={<p className="p-8 text-center text-sm text-stone-500">Carregando...</p>}>
          {tela === "regras" && <Regras onFaq={() => abrir("faq")} />}
          {tela === "faq" && <Faq />}
        </Suspense>
      </main>

      {tela === "mesa" && terminada && !eliminado && (
        <Vencedor partida={terminada} nome={terminada.winnerId ? nomeDe(terminada.winnerId) : "Sem vencedor"}
          onDeNovo={() => comecar(
            terminada.participants.map((p) => p.playerId),
            { apostada: ehApostada(terminada), valor: terminada.betValue },
            // Quem venceu embaralha a primeira rodada. A ordem na mesa não muda.
            terminada.winnerId ?? undefined,
          )}
          onMudar={() => prepararNova(terminada)} onCorrigir={() => setPainel("corrigir")}
          onAcertar={() => { setTerminadaId(null); irPara("financeiro"); }} onSair={() => { setTerminadaId(null); irPara("inicio"); }} />
      )}
      {tela === "mesa" && partida && encerrada && !eliminado && vez && (
        <RodadaEncerrada numero={partida.rounds.length} bateu={nomeDe(partida.rounds.at(-1)?.winnerId ?? "")} embaralha={nomeDe(vez)}
          onContinuar={() => setEncerrada(false)} onTrocar={() => setPainel("vez")} />
      )}
      {eliminado && (
        <Eliminado nome={nomeDe(eliminado.playerId)} pontos={eliminado.score} posicao={eliminadoAtual + 1} total={eliminados.length}
          onContinuar={() => (eliminadoAtual + 1 < eliminados.length ? setEliminadoAtual((i) => i + 1) : setEliminados([]))} />
      )}

      {base && (
        <LancarRodada
          titulo={aCorrigir ? `Corrigir rodada ${base.rounds.length + 1}` : `Rodada ${base.rounds.length + 1}`}
          chave={`${base.id}:${base.rounds.length}:${aCorrigir ? "correcao" : "nova"}`} inicial={inicial}
          linhas={emJogo(base).filter((p) => !ultima || p.playerId in ultima.scores).map((p) => ({ id: p.playerId, nome: nomeDe(p.playerId), antes: p.score }))}
          onFechar={() => { if (aCorrigir) limparRascunho(); setPainel(null); }}
          onSalvar={(pontos, bateuId) => salvarRodada(base, pontos, bateuId)} />
      )}
      {painel === "vez" && partida && (
        <PainelVez partida={partida} atual={vez} nomeDe={nomeDe} onFechar={() => setPainel(null)}
          onEscolher={(id) => { mudarPartida((m) => ({ ...m, dealerId: id })); setPainel(null); }} />
      )}
      {painel === "entrada" && partida && (
        <PainelEntrada partida={partida} jogadores={jogadores} onFechar={() => setPainel(null)}
          onConfirmar={(quem) => {
            const id = "id" in quem ? quem.id : uid();
            if ("nome" in quem) atualizar((d) => ({ ...d, players: [...d.players, { id, name: quem.nome, pix: quem.pix }] }));
            mudarPartida((m) => entrarNaPartida(m, id));
            setPainel(null);
          }} />
      )}
      {painel === "descartar" && partida && (
        <PainelDescartar onFechar={() => setPainel(null)} onConfirmar={() => {
          atualizar((d) => ({ ...d, matches: d.matches.filter((m) => m.status !== "active") }));
          limparRascunho();
          setPainel(null);
          prepararNova(partida);
        }} />
      )}
      {acerto && (
        <PainelAcerto transferencias={acerto} nomeDe={nomeDe} pixDe={pixDe} onFechar={() => setAcerto(null)}
          onConfirmar={() => {
            const settlement = { id: uid(), date: Date.now(), transactions: acerto };
            atualizar((d) => ({
              ...d,
              ledger: d.ledger.map((l) => (l.settled ? l : { ...l, settled: true, settlementId: settlement.id })),
              settlements: [...d.settlements, settlement],
            }));
            setAcerto(null);
          }} />
      )}
    </div>
  );
}
