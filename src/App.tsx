import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ChevronLeft, Ellipsis } from "lucide-react";
import { FundoDeFeltro } from "./componentes/Naipe";
import { limparRascunho, useDados, type Rascunho } from "./lib/armazenamento";
import {
  calcularSaldos, calcularTransferencias, criarPartida, desfazerUltimaRodada, ehApostada, emJogo, entrarNaPartida,
  lancamentosDaPartida, ordemAPartirDoVencedor, quemEmbaralha, registrarRodada, reordenar, uid, valorDoBolo,
} from "./lib/jogo";
import { dinheiro } from "./lib/formato";
import { naipeDoJogador } from "./lib/naipes";
import type { Partida, Transferencia } from "./tipos";
import { Eliminado, RodadaEncerrada, Vencedor } from "./telas/Avisos";
import { Financeiro } from "./telas/Financeiro";
import { Historico } from "./telas/Historico";
import { Inicio } from "./telas/Inicio";
import { Jogadores } from "./telas/Jogadores";
import { LancarRodada } from "./telas/LancarRodada";
import { Mesa } from "./telas/Mesa";
import { EscolherJogadores, OrdemEAposta, type Preparo } from "./telas/NovaPartida";
import { PainelAcerto, PainelDescartar, PainelEntrada, PainelMais, PainelVez } from "./telas/Paineis";

// As regras têm um leitor de texto pesado: carregam logo depois da tela inicial, sem atrasá-la.
const carregarRegras = () => import("./telas/Regras");
const Regras = lazy(() => carregarRegras().then((m) => ({ default: m.Regras })));
const Faq = lazy(() => carregarRegras().then((m) => ({ default: m.Faq })));

const TITULOS = {
  inicio: "", nova: "Nova partida", ordem: "Ordem e aposta", mesa: "Partida", jogadores: "Jogadores",
  financeiro: "Financeiro", historico: "Histórico", regras: "Regras do jogo", faq: "Perguntas frequentes",
};
type Tela = keyof typeof TITULOS;
type PainelAberto = "mais" | "rodada" | "corrigir" | "vez" | "entrada" | "descartar" | null;

const BOTAO_REDONDO = "vidro w-[52px] h-[52px] rounded-full flex items-center justify-center flex-shrink-0";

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
  const daRodada = terminada ?? partida;
  const vez = partida && quemEmbaralha(partida);
  const naMesa = tela === "mesa" ? partida : undefined;
  const titulo = naMesa ? `Rodada ${naMesa.rounds.length + 1}` : TITULOS[tela];
  const subtitulo = naMesa ? (ehApostada(naMesa) ? `Bolo de ${dinheiro(valorDoBolo(naMesa))}` : "Sem aposta")
    : tela === "nova" ? "Quem vai jogar?" : tela === "financeiro" ? "Quem paga e quem recebe" : "";

  return (
    <div className="tela relative isolate flex flex-col text-feltro-tinta max-w-md mx-auto overflow-hidden">
      <FundoDeFeltro />
      {tela !== "inicio" && (
        <header className="px-4 pb-1.5 topo-seguro flex items-center gap-3 flex-shrink-0">
          <button onClick={voltar} aria-label="Voltar" className={BOTAO_REDONDO}><ChevronLeft size={27} /></button>
          <div className="flex-1 min-w-0">
            <h1 className="text-[25px] leading-tight font-extrabold">{titulo}</h1>
            {subtitulo && <p className="text-[17px] leading-tight">{subtitulo}</p>}
          </div>
          {naMesa && <button onClick={() => setPainel("mais")} aria-label="Mais opções" className={BOTAO_REDONDO}><Ellipsis size={27} /></button>}
        </header>
      )}
      {falhaAoSalvar && (
        <p role="alert" className="bg-[#fff1c9] text-[#5c3b00] text-lg leading-snug font-semibold px-4 py-3">Não foi possível salvar neste navegador. Se fechar o app agora, os últimos pontos se perdem.</p>
      )}

      <main ref={rolagem} data-rolagem className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain">
        {tela === "inicio" && (
          <Inicio
            aAcertar={saldos.filter((s) => Math.abs(s.amount) > 0.005).length} temPartida={!!partida}
            onIniciar={() => (partida ? irPara("mesa") : prepararNova())} onJogadores={() => abrir("jogadores")}
            onRegras={() => abrir("regras")} onFinanceiro={() => abrir("financeiro")} onHistorico={() => abrir("historico")}
          />
        )}
        {tela === "nova" && (
          <EscolherJogadores jogadores={jogadores} preparo={preparo} setPreparo={setPreparo}
            onContinuar={() => abrir("ordem")} onNovoJogador={() => abrir("jogadores")} />
        )}
        {tela === "ordem" && (
          <OrdemEAposta jogadores={jogadores} ultimoValor={dados.lastBetValue} preparo={preparo} setPreparo={setPreparo} onComecar={comecar} />
        )}
        {tela === "mesa" && partida && (
          <Mesa key={partida.id} partida={partida} nomeDe={nomeDe}
            onRegistrar={() => setPainel("rodada")} onTrocarVez={() => setPainel("vez")}
            onReordenar={(ids) => mudarPartida((m) => reordenar(m, ids))} />
        )}
        {tela === "mesa" && !partida && !terminada && (
          <div className="flex flex-col items-center gap-3 py-20 text-center">
            <p className="text-xl">Nenhuma partida em andamento</p>
            <button onClick={() => irPara("inicio")} className="vidro secundario max-w-xs">Voltar ao início</button>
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
        <Suspense fallback={<p className="p-8 text-center text-xl">Carregando...</p>}>
          {tela === "regras" && <Regras onFaq={() => abrir("faq")} />}
          {tela === "faq" && <Faq />}
        </Suspense>
      </main>

      {tela === "mesa" && terminada && !eliminado && (
        <Vencedor partida={terminada} nome={terminada.winnerId ? nomeDe(terminada.winnerId) : "Sem vencedor"}
          naipe={naipeDoJogador(terminada, terminada.winnerId ?? "")}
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
        <RodadaEncerrada numero={partida.rounds.length} bateu={nomeDe(partida.rounds.at(-1)?.winnerId ?? "")} embaralha={nomeDe(vez)} naipe={naipeDoJogador(partida, vez)}
          onContinuar={() => setEncerrada(false)} onTrocar={() => setPainel("vez")} />
      )}
      {eliminado && daRodada && (
        <Eliminado nome={nomeDe(eliminado.playerId)} naipe={naipeDoJogador(daRodada, eliminado.playerId)} pontos={eliminado.score} posicao={eliminadoAtual + 1} total={eliminados.length}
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
      {painel === "mais" && partida && (
        <PainelMais rodadasFeitas={partida.rounds.length} onFechar={() => setPainel(null)}
          onCorrigir={() => setPainel("corrigir")} onAdicionar={() => setPainel("entrada")} onDescartar={() => setPainel("descartar")} />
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
