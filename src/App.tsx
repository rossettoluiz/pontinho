// @ts-nocheck
import { useState, useEffect } from "react";
import logo from "./assets/2.svg";
import {
  Play, Users, Wallet, Clock, BookOpen, Plus, X, Check, Trophy,
  UserPlus, Trash2, Pencil, ChevronDown, ChevronUp, ChevronLeft, ArrowRightLeft,
  Loader2, AlertCircle, Search, RefreshCw, ChevronRight, HelpCircle
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import mesaImg from "./assets/monte-reduzido.jpg";
import CoringaImg from "./assets/coringa-reduzido.jpg";
import TrincaImg from "./assets/trinca-reduzida.jpg";

const STORAGE_KEY = "pontinho-data-v4";

const DEFAULT_RULES = `# 🃏 Regras do Pontinho

**Objetivo:** o jogo se passa em várias rodadas. Em cada rodada, tente ser o primeiro a se livrar de todas as cartas da mão, formando trincas e sequências — ou, se não conseguir bater, termine com o menor número de pontos possível. Quem acumular **mais de 100 pontos** é eliminado. Vence quem sobrar em jogo.

---

## 1. Preparação

- Sem limite fixo de jogadores.
- O jogo corre no sentido **anti-horário**.
- Usam-se **2 baralhos de 52 cartas** (incluindo os palhaços/jokers).
- Cada jogador recebe **9 cartas**.

![Mesa do jogo](mesa-montada)

---

## 2. A carta virada e os coringas

- **Vira:** a carta revelada no início da rodada.
- A rodada tem sempre **5 coringas**:
  - **Espelho** (1 carta): a carta idêntica à vira — mesmo número e mesmo naipe.
  - **As 4 cartas do número seguinte** ao da vira, na cor correspondente (2 naipes × 2 baralhos).
- **Exemplo:** vira = 6 de copas →
  - Espelho = o outro 6 de copas
  - Os quatro 7 vermelhos (7 de copas (×2), 7 de ouros (×2))
  - Total: 5 coringas nessa rodada.
- Esses 5 coringas só podem ser usados para completar o **meio de uma sequência** (a "gaveta" — veja o item 3). **Não podem** ser usados em trinca.
- Como as 4 cartas do número seguinte (no exemplo, os 7 vermelhos) se tornam coringas, fica impossível usar uma carta "normal" daquele número/cor em qualquer combinação. Por isso existe o **Palhaço** (joker): ele representa especificamente essa carta (ex.: 7 vermelho) e pode ser usado no lugar dela sempre que ela for necessária — em trinca **ou** sequência. Diferente dos outros coringas, ele não é livre: só vale como essa carta específica.
- Se o palhaço ficar na mão no fim da rodada, conta o valor da carta que representa (ex.: 7 pontos) — não o valor padrão de coringa.

![Explicação visual dos coringas e do palhaço](Coringa)

---

## 3. Combinações válidas para descer

### Trinca
3 cartas de **mesmo valor**, naipes diferentes.
- Pode duplicar com outra carta do mesmo valor **se o naipe dela já estiver na trinca**.
- Se você não tiver o naipe que já está na trinca, **não pode** descer essa carta ali — isso formaria uma "quadra", o que não é permitido.
- 🚫 Os coringas (espelho e número seguinte) **não** entram na trinca. Só o Palhaço pode, quando representa a carta específica que falta.

### Sequência (com "gaveta")
3 ou mais cartas **seguidas, do mesmo naipe**. A **gaveta** é a carta do meio que falta para completar a sequência — é aí que o coringa **pode** entrar.

**Exemplo de gaveta:** tenho 2 e 4 de paus → um coringa entra como o 3 de paus.

**Limite da sequência:** ela não pode continuar depois do Ás. Exemplo — "família real": J, Q, K, A é válido, mas não é possível colocar um 2 depois do A para esticar a sequência.

**Sequências não podem ser desmontadas:** uma vez baixada, não é possível "quebrar" uma sequência para reorganizar as cartas (isso não é o jogo de Mexe-Mexe). Exemplo: existe uma sequência 2-3-4-5-6 na mesa e você tem outro 4 igual; você **não pode** quebrá-la em 2-3-4 e 4-5-6.

![Explicação visual de trinca e sequência](Trinca)

---

## 4. Como funciona o turno

1. **Início:** na sua vez, compre 1 carta — do **monte de compra** ou do **topo do lixo (descarte)**, à sua escolha.
2. **Descer as cartas:** você pode baixar suas próprias trincas/sequências, ou completar trincas/sequências que **outros jogadores** já desceram na mesa — mas só pode completar o jogo dos outros depois de já ter descido sua **própria primeira trinca**.
3. **Fim do turno:** sempre descarte uma carta — mesmo nos turnos em que você baixar uma trinca ou sequência.

### Observações importantes

- **Atravessar (furar a fila):** o jogo é dinâmico — acompanhe os descartes de todos. Se o descarte de outro jogador completa uma trinca ou sequência para você, pode pegá-lo fora da sua vez, mesmo sem ter feito sua primeira trinca ainda. Nesse caso (fora da vez), a carta só pode ser usada para descer um jogo formado na sua própria mão — não pode ser usada para completar ou estender um jogo que já esteja na mesa. Além disso, quem atravessa não compra nem descarta, pois não é a vez dela: só desce o jogo correspondente, e o turno segue normalmente até chegar nela.
  - Se mais de um jogador precisar da mesma carta, tem preferência quem estiver **mais próximo na ordem do jogo**.
  - **Importante:** essa restrição vale só para o atravessar. Na sua vez normal, ao comprar do monte ou do lixo, a carta pode ser usada livremente — inclusive para completar ou estender sequências e trincas que já estão na mesa.
- **Se o monte de compra acabar:** embaralha-se novamente o lixo (mantendo os coringas da rodada, sem virar uma nova carta) e forma-se um novo monte, e o jogo continua normalmente.
- **Regra do coringa no fim de jogo:** se um jogador está prestes a ganhar a rodada e ainda tem um coringa na mão, ele pode usá-lo livremente — inclusive em trinca, ou numa sequência sem precisar de gaveta. É uma regra controversa (quebra um pouco a lógica normal), mas existe para priorizar quem vai bater e evitar que ele fique com a pontuação alta de um coringa na mão.

---

## 5. Pontuação (cartas que sobrarem na mão)

| Carta | Pontos |
|---|---|
| Coringa (espelho ou número seguinte) | 20 |
| Palhaço (se não usado) | vale o número que representa (ex.: 7) |
| Ás | 15 |
| Figuras (J, Q, K) | 10 |
| Demais cartas (2 a 10) | valor de face |

> 💡 **Dica:** o jogo é sempre uma corrida entre baixar todas as suas trincas/sequências (e ganhar a rodada) ou, se não der, terminar com o mínimo de pontos possível. Use o "feeling" e a contagem de cartas que já apareceram em jogo — chega um momento em que vale mais a pena se desfazer das cartas de maior valor antes que alguém bata.

---

## 6. Entrada de novos jogadores e fim de jogo

- Ninguém pode bater antes de **todos** jogarem pelo menos 1 vez.
- Quem passar de **100 pontos** perde (estoura).
- **Entrada de novo jogador (opcional):** se o jogo já começou mas teve poucas rodadas, um jogador novo pode entrar, começando com a pontuação igual à do **pior colocado** da mesa.

`;

const DEFAULT_FAQ = `# 🃏 FAQ do Pontinho — Dúvidas Frequentes
---

## Coringas e Palhaço

**1. Posso usar o coringa pra completar uma trinca?**
Não. O coringa (espelho ou número seguinte) só entra na gaveta de uma sequência. Quem pode entrar numa trinca no lugar de uma carta que falta é só o Palhaço — e só como a carta específica que ele representa.

**2. Qual a diferença entre o coringa e o Palhaço?**
O coringa é livre, mas só serve pra gaveta de sequência. O Palhaço é fixo: representa uma carta específica (ex.: 7 vermelho) e pode ser usado tanto em trinca quanto em sequência, sempre no lugar daquela carta.

**3. Quanto vale o coringa ou o Palhaço se ficarem na minha mão no fim da rodada?**
O coringa (espelho ou número seguinte) vale 20 pontos. O Palhaço, se não usado, vale o número da carta que ele representa (ex.: 7 pontos), não os 20 pontos padrão.

**4. Existe alguma situação em que o coringa pode ser usado livremente, até em trinca?**
Sim — a regra do fim de jogo: se você está prestes a bater e ainda tem um coringa na mão, pode usá-lo como quiser (inclusive em trinca, ou numa sequência sem precisar de gaveta).

**5. Se a vira for um Ás, quais são os coringas? E se for um Rei?**
Sim, a lógica se mantém: se a vira for Ás, os coringas do número seguinte são os 2 vermelhos (ou pretos, dependendo da cor do Ás). Se a vira for Rei, o número seguinte é o Ás — que nessa rodada vale como coringa (20 pontos se sobrar na mão) em vez dos 15 pontos normais de Ás.

**6. O que acontece se a carta virada (vira) sair sendo o próprio Palhaço (joker físico)?**
Vira-se outra carta no lugar, e o Palhaço sorteado vai pro meio do baralho (monte de compra), aguardando ser comprado normalmente mais tarde.

---

## Trincas e Sequências

**7. Posso duplicar mais de uma carta na mesma trinca?**
Sim, desde que o naipe já esteja representado na trinca. Como são dois baralhos, é possível ter, por exemplo, dois 7 de copas na mesma trinca.

**8. Posso desmontar uma sequência que já está na mesa pra reorganizar as cartas?**
Não. Uma sequência baixada não pode ser quebrada ou reorganizada (não é Mexe-Mexe). Ex.: se há 2-3-4-5-6 na mesa e você tem outro 4, não dá pra separar em 2-3-4 e 4-5-6.

**9. Numa sequência J-Q-K-A, posso continuar e colocar um 2 depois do Ás?**
Não. A sequência se encerra no Ás.

**10. O Ás pode abrir uma sequência (A-2-3), além de fechar (J-Q-K-A)?**
Sim, o Ás serve nas duas pontas: pode finalizar uma sequência (depois do K) e também abrir uma (antes do 2).

---

## Turno, compra e descarte

**11. O que é "atravessar" (furar a fila)?**
É pegar o descarte de outro jogador fora da sua vez, quando aquela carta completa uma trinca ou sequência que está pronta na sua própria mão — mesmo que você ainda não tenha feito sua primeira trinca.

**12. Posso atravessar pra completar o jogo de outro jogador (que já está na mesa)?**
Não. Atravessar só vale pra descer uma combinação que é sua, formada com cartas da sua própria mão. Pra adicionar carta no jogo dos outros (que já está na mesa), você precisa ter feito sua própria primeira trinca, e a carta precisa vir de uma compra normal (do monte ou do lixo, na sua vez) — não de um atravessar.

**13. Posso usar uma carta do lixo (descarte) pra completar ou estender um jogo que já está na mesa?**
Depende de como você pegou a carta:
- **Na sua vez normal** (comprando do monte ou do lixo): sim, pode usar livremente — inclusive para completar ou estender uma sequência ou trinca que já está na mesa, se tiver o número seguinte.
- **Atravessando fora da vez:** não. Nesse caso, a carta só pode ser usada para descer um jogo (trinca ou sequência) formado inteiramente na sua própria mão — não pode ser usada pra completar ou estender um jogo que já está na mesa.
*Exemplo do atravessar: na mesa há a sequência 3-4-5 de copas e você tem um 7 de copas na mão. Se alguém descartar o 6 de copas, você não pode atravessar pra pegá-lo, encaixar na mesa depois do 5 e emendar seu 7 — essa jogada só vale se vier de uma compra normal, na sua vez.*

**14. Quem atravessa (fura a fila) também descarta no final, como se fosse a vez dela?**
Não. Quem atravessa nunca descarta — não é a vez dela, então ela só desce o jogo correspondente. O turno só inclui descarte quando realmente chega a vez normal daquele jogador, seguindo a ordem do jogo.

**15. Na minha vez normal, posso escolher comprar do monte OU do lixo (descarte)?**
Sim. Quando for sua vez, você pode comprar do monte de compra ou pegar a carta do topo do lixo — a escolha é livre.

**16. O que acontece se o monte de compra acabar?**
Embaralha-se novamente o lixo (mantendo os coringas da rodada — não se vira uma nova carta), formando um novo monte de compra, e o jogo continua normalmente.

---

## Pontuação e fim de jogo

**17. É possível bater sem precisar descartar no final?**
Sim. Se as combinações que você baixar fecharem sua mão exatamente (zero cartas sobrando), você bate sem precisar descartar.

---`;

const defaultData = {
  players: [],
  matches: [],
  ledger: [],
  settlements: [],
  rules: DEFAULT_RULES,
  faq: DEFAULT_FAQ,
  lastBetValue: 5,
};

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function formatMoney(v) {
  const n = Number(v) || 0;
  return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function initials(name) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  return (parts[0][0] + (parts[1] ? parts[1][0] : "")).toUpperCase();
}

function scoreTier(score) {
  if (score >= 90) return { text: "text-red-600", stripe: "bg-red-600", label: "⚠ Perigo!" };
  if (score >= 75) return { text: "text-orange-600", stripe: "bg-orange-600", label: "▲ Atenção" };
  if (score >= 60) return { text: "text-amber-600", stripe: "bg-amber-600", label: "• Cuidado" };
  return { text: "text-green-600", stripe: "bg-green-600", label: "✓ Seguro" };
}

function computeTransactions(balances) {
  const creditors = balances.filter((b) => b.amount > 0.005).map((b) => ({ ...b })).sort((a, b) => b.amount - a.amount);
  const debtors = balances.filter((b) => b.amount < -0.005).map((b) => ({ ...b, amount: -b.amount })).sort((a, b) => b.amount - a.amount);
  const txs = [];
  let i = 0, j = 0;
  while (i < debtors.length && j < creditors.length) {
    const d = debtors[i], c = creditors[j];
    const amt = Math.min(d.amount, c.amount);
    txs.push({ from: d.playerId, to: c.playerId, amount: Math.round(amt * 100) / 100 });
    d.amount -= amt;
    c.amount -= amt;
    if (d.amount < 0.01) i++;
    if (c.amount < 0.01) j++;
  }
  return txs;
}

function getRoundHistory(match, playerId) {
  return match.rounds
    .map((r, idx) => ({ idx, raw: r.scores[playerId] }))
    .filter((r) => r.raw !== undefined)
    .map((r) => ({ roundNumber: r.idx + 1, pts: Number(r.raw || 0) }));
}

function dateLabel(ts) {
  const d = new Date(ts);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  const sameDay = (a, b) => a.toDateString() === b.toDateString();
  if (sameDay(d, today)) return "Hoje";
  if (sameDay(d, yesterday)) return "Ontem";
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
}

function timeLabel(ts) {
  return new Date(ts).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

const SHAKE_CSS = `
@keyframes pontinho-shake {
  10%, 90% { transform: translateX(-1px); }
  20%, 80% { transform: translateX(2px); }
  30%, 50%, 70% { transform: translateX(-4px); }
  40%, 60% { transform: translateX(4px); }
}
@keyframes pontinho-slideup { from { transform: translateY(100%); } to { transform: translateY(0); } }
`;

const markdownComponents = {
  h1: ({ children }) => <h1 className="text-lg font-extrabold text-stone-900 mt-4 mb-2">{children}</h1>,
  h2: ({ children }) => <h2 className="text-base font-extrabold text-stone-900 mt-4 mb-2">{children}</h2>,
  h3: ({ children }) => <h3 className="text-sm font-bold text-stone-900 mt-3 mb-1">{children}</h3>,
  p: ({ children }) => <p className="text-sm text-stone-600 leading-relaxed mb-2">{children}</p>,
  strong: ({ children }) => <strong className="font-bold text-stone-900">{children}</strong>,
  ul: ({ children }) => <ul className="list-disc pl-5 text-sm text-stone-600 space-y-1 mb-2">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal pl-5 text-sm text-stone-600 space-y-1 mb-2">{children}</ol>,
  li: ({ children }) => <li>{children}</li>,
  blockquote: ({ children }) => <blockquote className="border-l-4 border-stone-200 pl-3 italic text-stone-400 text-xs my-3">{children}</blockquote>,
  hr: () => <hr className="border-stone-200 my-4" />,
  table: ({ children }) => <table className="w-full text-xs border-collapse mb-3">{children}</table>,
  th: ({ children }) => <th className="border-b border-stone-200 text-left font-bold text-stone-700 py-1.5 px-2">{children}</th>,
  td: ({ children }) => <td className="border-b border-stone-100 text-stone-600 py-1.5 px-2">{children}</td>,
  img: ({ src, alt }) => {
    const localImages = {
      "mesa-montada": mesaImg,
      "Coringa": CoringaImg,
      "Trinca": TrincaImg
    };
    const resolved = localImages[src] || src;
    return <img src={resolved} alt={alt} className="w-full rounded-lg my-2" />;
  },
};

export default function PontinhoApp() {
  const [data, setData] = useState(defaultData);
  const [loaded, setLoaded] = useState(false);
  const [screen, setScreen] = useState("home");
  const [backTarget, setBackTarget] = useState("home");

  // jogadores
  const [newName, setNewName] = useState("");
  const [newPix, setNewPix] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editPix, setEditPix] = useState("");

  // nova partida
  const [selectedIds, setSelectedIds] = useState([]);
  const [betValueInput, setBetValueInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showValidation, setShowValidation] = useState(false);
  const [shake, setShake] = useState(false);

  // rodada
  const [showRoundModal, setShowRoundModal] = useState(false);
  const [roundInputs, setRoundInputs] = useState({});
  const [bateuSet, setBateuSet] = useState({});
  const [expandedPlayers, setExpandedPlayers] = useState({});

  // entrada tardia
  const [showLateModal, setShowLateModal] = useState(false);
  const [lateMode, setLateMode] = useState("select");
  const [lateSelectedId, setLateSelectedId] = useState("");
  const [lateName, setLateName] = useState("");
  const [latePix, setLatePix] = useState("");

  // cancelar partida
  const [showCancelMatchModal, setShowCancelMatchModal] = useState(false);

  // acerto de contas
  const [showSettleModal, setShowSettleModal] = useState(false);
  const [pendingTxs, setPendingTxs] = useState([]);

  // historico
  const [expandedMatchId, setExpandedMatchId] = useState(null);
  const [expandedGroups, setExpandedGroups] = useState({});
  const [histSubTab, setHistSubTab] = useState("partidas");

  // overlays de jogo
  const [elimAlert, setElimAlert] = useState(null);
  const [elimIndex, setElimIndex] = useState(0);
  const [justFinished, setJustFinished] = useState(null);

  useEffect(() => { load(); }, []);

  async function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setData({ ...defaultData, ...JSON.parse(raw), rules: DEFAULT_RULES, faq: DEFAULT_FAQ });
    } catch (e) {}
    setLoaded(true);
  }

  async function persist(newData) {
    setData(newData);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(newData)); }
    catch (e) { console.error("Erro ao salvar dados do Pontinho", e); }
  }

  function getPlayer(id) {
    return data.players.find((p) => p.id === id) || { id, name: "Jogador removido", pix: "" };
  }

  const activeMatch = data.matches.find((m) => m.status === "active");
  const finishedMatches = data.matches.filter((m) => m.status === "finished");

  // ---------- navegação ----------
  function goHome() { setScreen("home"); setBackTarget("home"); }
  function goBack() { setScreen(backTarget); setBackTarget("home"); }
  function openNovaPartida(prefillIds = [], prefillBet = "") {
    setSelectedIds(prefillIds); setBetValueInput(prefillBet ? String(prefillBet) : "");
    setSearchQuery(""); setShowValidation(false);
    setScreen("nova-partida"); setBackTarget("home");
  }
  function openJogadores(from) { setBackTarget(from || "home"); setScreen("jogadores"); }
  function openFinanceiro() { setBackTarget("home"); setScreen("financeiro"); }
  function openHistorico() { setBackTarget("home"); setScreen("historico"); }
  function openRegras() { setBackTarget("home"); setScreen("regras"); }
  function openFaq() { setBackTarget("regras"); setScreen("faq"); }

  // ---------- jogadores ----------
  function handleAddPlayer() {
    if (!newName.trim()) return;
    const p = { id: uid(), name: newName.trim(), pix: newPix.trim() };
    persist({ ...data, players: [...data.players, p] });
    setNewName(""); setNewPix("");
  }
  function startEdit(p) { setEditingId(p.id); setEditName(p.name); setEditPix(p.pix || ""); }
  function saveEdit() {
    persist({ ...data, players: data.players.map((p) => p.id === editingId ? { ...p, name: editName.trim(), pix: editPix.trim() } : p) });
    setEditingId(null);
  }
  function deletePlayerConfirm(id) {
    if (!window.confirm("Remover este jogador? O histórico financeiro dele será mantido.")) return;
    persist({ ...data, players: data.players.filter((p) => p.id !== id) });
  }

  // ---------- nova partida ----------
  function toggleSelected(id) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }
  function attemptStartMatch() {
    if (selectedIds.length < 2) {
      setShowValidation(true); setShake(true);
      return;
    }
    const bet = Number(betValueInput) || data.lastBetValue || 0;
    const match = {
      id: uid(), date: Date.now(), betValue: bet, status: "active",
      participants: selectedIds.map((id) => ({ playerId: id, score: 0, eliminated: false, lateEntry: false })),
      rounds: [],
    };
    persist({ ...data, matches: [...data.matches, match], lastBetValue: bet });
    setSelectedIds([]); setBetValueInput(""); setShowValidation(false);
    setScreen("partida"); setBackTarget("home");
  }

  // ---------- rodada ----------
  function openRoundModal() {
    const init = {};
    activeMatch.participants.filter((p) => !p.eliminated).forEach((p) => (init[p.playerId] = ""));
    setRoundInputs(init); setBateuSet({}); setShowRoundModal(true);
  }
  function toggleBateu(playerId) {
    setBateuSet((prev) => {
      const next = { ...prev, [playerId]: !prev[playerId] };
      if (next[playerId]) setRoundInputs((r) => ({ ...r, [playerId]: "0" }));
      return next;
    });
  }
  function saveRound() {
    const match = activeMatch;
    const newlyElim = [];
    const newParticipants = match.participants.map((p) => {
      if (p.eliminated) return p;
      const pts = Number(roundInputs[p.playerId] || 0);
      const newScore = p.score + pts;
      const eliminated = newScore > 100;
      if (eliminated) newlyElim.push({ playerId: p.playerId, name: getPlayer(p.playerId).name, finalScore: newScore });
      return { ...p, score: newScore, eliminated };
    });
    const round = { id: uid(), number: match.rounds.length + 1, scores: roundInputs, date: Date.now() };
    let updatedMatch = { ...match, participants: newParticipants, rounds: [...match.rounds, round] };
    const stillActive = newParticipants.filter((p) => !p.eliminated);
    let newLedger = data.ledger;

    if (stillActive.length <= 1) {
      const winner = stillActive[0];
      updatedMatch = { ...updatedMatch, status: "finished", winnerId: winner ? winner.playerId : null, endDate: Date.now() };
      if (winner) {
        const n = updatedMatch.participants.length;
        const bet = updatedMatch.betValue;
        newLedger = [...data.ledger, ...updatedMatch.participants.map((p) => ({
          id: uid(), matchId: updatedMatch.id, playerId: p.playerId,
          amount: p.playerId === updatedMatch.winnerId ? bet * (n - 1) : -bet, settled: false,
        }))];
      }
      setJustFinished(updatedMatch.id);
    }

    persist({ ...data, matches: data.matches.map((m) => (m.id === match.id ? updatedMatch : m)), ledger: newLedger });
    setShowRoundModal(false);
    if (newlyElim.length > 0) { setElimAlert(newlyElim); setElimIndex(0); }
  }

  // ---------- entrada tardia ----------
  function openLateModal() {
    setLateMode("select"); setLateSelectedId(""); setLateName(""); setLatePix(""); setShowLateModal(true);
  }
  function confirmLateEntry() {
    const match = activeMatch;
    const activePs = match.participants.filter((p) => !p.eliminated);
    const maxScore = activePs.length ? Math.max(...activePs.map((p) => p.score)) : 0;
    let playerId = lateSelectedId;
    let newPlayersList = data.players;
    if (lateMode === "new") {
      if (!lateName.trim()) return;
      const p = { id: uid(), name: lateName.trim(), pix: latePix.trim() };
      newPlayersList = [...data.players, p];
      playerId = p.id;
    }
    if (!playerId) return;
    const newParticipant = { playerId, score: maxScore, eliminated: false, lateEntry: true, joinedAtRound: match.rounds.length };
    const updatedMatch = { ...match, participants: [...match.participants, newParticipant] };
    persist({ ...data, players: newPlayersList, matches: data.matches.map((m) => (m.id === match.id ? updatedMatch : m)) });
    setShowLateModal(false);
  }

  // ---------- cancelar partida em andamento ----------
  function cancelActiveMatch() {
    persist({ ...data, matches: data.matches.filter((m) => m.status !== "active") });
    setShowCancelMatchModal(false);
    openNovaPartida();
  }

  // ---------- fim de partida: 3 ações ----------
  function iniciarNovoJogoMesmosJogadores() {
    const finished = data.matches.find((m) => m.id === justFinished);
    if (!finished) return;
    const match = {
      id: uid(), date: Date.now(), betValue: finished.betValue, status: "active",
      participants: finished.participants.map((p) => ({ playerId: p.playerId, score: 0, eliminated: false, lateEntry: false })),
      rounds: [],
    };
    persist({ ...data, matches: [...data.matches, match] });
    setJustFinished(null); setElimAlert(null);
    setScreen("partida"); setBackTarget("home");
  }
  function acrescentarNovoJogadorFimDePartida() {
    const finished = data.matches.find((m) => m.id === justFinished);
    setJustFinished(null); setElimAlert(null);
    openNovaPartida(finished ? finished.participants.map((p) => p.playerId) : [], finished ? finished.betValue : "");
  }
  function acertarContasFimDePartida() {
    setJustFinished(null); setElimAlert(null);
    openFinanceiro();
  }

  // ---------- financeiro ----------
  const unsettledLedger = data.ledger.filter((l) => !l.settled);
  const balanceMap = {};
  unsettledLedger.forEach((l) => { balanceMap[l.playerId] = (balanceMap[l.playerId] || 0) + l.amount; });
  const balances = Object.entries(balanceMap).map(([playerId, amount]) => ({ playerId, amount }));
  function openSettlePreview() { setPendingTxs(computeTransactions(balances)); setShowSettleModal(true); }
  function confirmSettle() {
    const settlement = { id: uid(), date: Date.now(), transactions: pendingTxs };
    const newLedger = data.ledger.map((l) => (l.settled ? l : { ...l, settled: true, settlementId: settlement.id }));
    persist({ ...data, ledger: newLedger, settlements: [...data.settlements, settlement] });
    setShowSettleModal(false);
  }

  if (!loaded) {
    return (
      <div className="h-screen flex items-center justify-center bg-stone-100 text-stone-500">
        <Loader2 className="animate-spin mr-2" size={20} /> Carregando Pontinho...
      </div>
    );
  }

  const titles = {
    "nova-partida": "Nova partida", partida: "Partida em andamento", jogadores: "Jogadores",
    financeiro: "Financeiro", historico: "Histórico", regras: "Regras do jogo", faq: "Perguntas Frequentes",
  };

  return (
    <div className="h-screen flex flex-col bg-stone-100 text-stone-900">
      <style>{SHAKE_CSS}</style>

      {screen !== "home" && (
        <div className="sticky top-0 z-10 bg-stone-900 px-2 py-3 flex items-center gap-1 max-w-md mx-auto w-full flex-shrink-0">
          <button onClick={goBack} className="text-white p-2 -ml-1">
            <ChevronLeft size={22} />
          </button>
          <span className="font-extrabold text-base text-white">{titles[screen]}</span>
        </div>
      )}

      <div className="flex-1 overflow-y-auto max-w-md mx-auto w-full">
        {screen === "home" && (
          <HomeScreen
            data={data} activeMatch={activeMatch} balances={balances} finishedMatches={finishedMatches}
            onIniciar={() => (activeMatch ? (setScreen("partida"), setBackTarget("home")) : openNovaPartida())}
            onJogadores={() => openJogadores("home")}
            onRegras={openRegras}
            onFinanceiro={openFinanceiro}
            onHistorico={openHistorico}
          />
        )}

        {screen === "nova-partida" && (
          <div className="p-4">
            <NovaPartidaScreen
              data={data} selectedIds={selectedIds} toggleSelected={toggleSelected}
              betValueInput={betValueInput} setBetValueInput={setBetValueInput}
              searchQuery={searchQuery} setSearchQuery={setSearchQuery}
              attemptStartMatch={attemptStartMatch}
              showValidation={showValidation} shake={shake} setShake={setShake}
              onAddNewPlayer={() => openJogadores("nova-partida")}
            />
          </div>
        )}

        {screen === "partida" && (
          <JogoTab
            data={data} activeMatch={activeMatch} getPlayer={getPlayer}
            openRoundModal={openRoundModal} openLateModal={openLateModal}
            expandedPlayers={expandedPlayers} setExpandedPlayers={setExpandedPlayers}
            elimAlert={elimAlert} elimIndex={elimIndex} setElimIndex={setElimIndex} setElimAlert={setElimAlert}
            justFinished={justFinished}
            iniciarNovoJogoMesmosJogadores={iniciarNovoJogoMesmosJogadores}
            acrescentarNovoJogadorFimDePartida={acrescentarNovoJogadorFimDePartida}
            acertarContasFimDePartida={acertarContasFimDePartida}
            goHome={goHome}
            onCancelMatch={() => setShowCancelMatchModal(true)}
          />
        )}

        {screen === "jogadores" && (
          <div className="p-4">
            <JogadoresTab
              data={data} newName={newName} setNewName={setNewName} newPix={newPix} setNewPix={setNewPix}
              handleAddPlayer={handleAddPlayer} editingId={editingId} editName={editName} setEditName={setEditName}
              editPix={editPix} setEditPix={setEditPix} startEdit={startEdit} saveEdit={saveEdit}
              setEditingId={setEditingId} deletePlayerConfirm={deletePlayerConfirm}
            />
          </div>
        )}

        {screen === "financeiro" && (
          <div className="p-4">
            <FinanceiroTab balances={balances} getPlayer={getPlayer} openSettlePreview={openSettlePreview} />
          </div>
        )}

        {screen === "historico" && (
          <div className="p-4">
            <HistoricoTab
              data={data} getPlayer={getPlayer} expandedMatchId={expandedMatchId} setExpandedMatchId={setExpandedMatchId}
              expandedGroups={expandedGroups} setExpandedGroups={setExpandedGroups}
              histSubTab={histSubTab} setHistSubTab={setHistSubTab}
            />
          </div>
        )}

        {screen === "regras" && (
          <div className="p-4">
            <RegrasTab data={data} onOpenFaq={openFaq} />
          </div>
        )}

        {screen === "faq" && (
          <div className="p-4">
            <FaqTab data={data} />
          </div>
        )}
      </div>

      {showRoundModal && activeMatch && (
        <RoundModal match={activeMatch} getPlayer={getPlayer} roundInputs={roundInputs} setRoundInputs={setRoundInputs}
          bateuSet={bateuSet} toggleBateu={toggleBateu} onClose={() => setShowRoundModal(false)} onSave={saveRound} />
      )}
      {showLateModal && activeMatch && (
        <LateModal data={data} activeMatch={activeMatch} lateMode={lateMode} setLateMode={setLateMode}
          lateSelectedId={lateSelectedId} setLateSelectedId={setLateSelectedId} lateName={lateName} setLateName={setLateName}
          latePix={latePix} setLatePix={setLatePix} onClose={() => setShowLateModal(false)} onConfirm={confirmLateEntry} />
      )}
      {showSettleModal && (
        <SettleModal txs={pendingTxs} getPlayer={getPlayer} onClose={() => setShowSettleModal(false)} onConfirm={confirmSettle} />
      )}
      {showCancelMatchModal && (
        <CancelMatchModal onClose={() => setShowCancelMatchModal(false)} onConfirm={cancelActiveMatch} />
      )}
    </div>
  );
}

// =================== HOME ===================
function HomeScreen({ data, activeMatch, balances, finishedMatches, onIniciar, onJogadores, onRegras, onFinanceiro, onHistorico }) {
  const pendingCount = balances.filter((b) => Math.abs(b.amount) > 0.005).length;
  return (
    <div>
      <div className="relative bg-stone-900 px-6 pt-10 pb-8 rounded-b-[32px] overflow-hidden">
        <div className="absolute -right-4 -top-6 text-[140px] leading-none text-white/[0.05] select-none pointer-events-none rotate-12">♠</div>
        <div className="absolute -left-6 bottom-0 text-[110px] leading-none text-white/[0.04] select-none pointer-events-none -rotate-12">♦</div>
        <div className="relative flex items-center justify-center -my-6 overflow-hidden">
          <img src={logo} alt="Pontinho" className="h-40 w-auto" />
        </div>
        <p className="relative text-sm text-white/50 mb-6">Acompanhamento dos pontos e pagamento das apostas.</p>
        <div className="relative flex gap-2.5">
          <div className="flex-1 bg-white/10 rounded-xl px-3 py-2.5">
            <p className="text-xl font-extrabold text-white tabular-nums">{data.players.length}</p>
            <p className="text-[11px] text-white/45 font-medium">jogadores</p>
          </div>
          <div className="flex-1 bg-white/10 rounded-xl px-3 py-2.5">
            <p className="text-xl font-extrabold text-white tabular-nums">{finishedMatches.length}</p>
            <p className="text-[11px] text-white/45 font-medium">partidas</p>
          </div>
          <div className="flex-1 bg-white/10 rounded-xl px-3 py-2.5">
            <p className={`text-xl font-extrabold tabular-nums ${pendingCount > 0 ? "text-amber-400" : "text-white"}`}>{pendingCount}</p>
            <p className="text-[11px] text-white/45 font-medium">a acertar</p>
          </div>
        </div>
      </div>

      <div className="px-5 -mt-1 pt-6 space-y-3">
        <button onClick={onIniciar} className="w-full bg-red-600 text-white rounded-2xl px-5 py-4 flex items-center gap-3.5 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center flex-shrink-0"><Play size={20} /></div>
          <span className="font-extrabold text-[16px] flex-1 text-left">{activeMatch ? "Continuar partida" : "Iniciar partida"}</span>
          <ChevronRight size={20} className="opacity-70" />
        </button>

        <button onClick={onJogadores} className="w-full bg-white text-stone-900 rounded-2xl px-5 py-4 flex items-center gap-3.5 shadow-sm border border-stone-200">
          <div className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center flex-shrink-0"><Users size={20} className="text-stone-700" /></div>
          <span className="font-extrabold text-[16px] flex-1 text-left">Registrar Jogadores</span>
          <ChevronRight size={20} className="text-stone-300" />
        </button>

        <button onClick={onRegras} className="w-full bg-white text-stone-900 rounded-2xl px-5 py-4 flex items-center gap-3.5 shadow-sm border border-stone-200">
          <div className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center flex-shrink-0"><BookOpen size={20} className="text-stone-700" /></div>
          <span className="font-extrabold text-[16px] flex-1 text-left">Regras</span>
          <ChevronRight size={20} className="text-stone-300" />
        </button>

        <div className="flex items-center gap-3 pt-3 pb-1">
          <div className="flex-1 h-px bg-stone-200" />
          <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">Mais opções</span>
          <div className="flex-1 h-px bg-stone-200" />
        </div>

        <div className="flex gap-2.5 pb-6">
          <button onClick={onFinanceiro} className="flex-1 bg-white border border-stone-200 rounded-xl px-3 py-3 flex flex-col items-center gap-1 shadow-sm">
            <Wallet size={18} className="text-stone-600" />
            <span className="text-xs font-bold text-stone-600">Financeiro</span>
          </button>
          <button onClick={onHistorico} className="flex-1 bg-white border border-stone-200 rounded-xl px-3 py-3 flex flex-col items-center gap-1 shadow-sm">
            <Clock size={18} className="text-stone-600" />
            <span className="text-xs font-bold text-stone-600">Histórico</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// =================== NOVA PARTIDA ===================
function NovaPartidaScreen({
  data, selectedIds, toggleSelected, betValueInput, setBetValueInput, searchQuery, setSearchQuery,
  attemptStartMatch, showValidation, shake, setShake, onAddNewPlayer,
}) {
  const filtered = data.players.filter((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="space-y-3">
      {selectedIds.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
          {selectedIds.map((id) => {
            const p = data.players.find((pl) => pl.id === id);
            if (!p) return null;
            return (
              <span key={id} className="flex-shrink-0 bg-red-600 text-white text-xs font-bold pl-3 pr-1.5 py-1.5 rounded-full flex items-center gap-1">
                {p.name}
                <button onClick={() => toggleSelected(id)} className="bg-white/20 rounded-full p-0.5"><X size={11} /></button>
              </span>
            );
          })}
        </div>
      )}

      <div className="relative">
        <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar jogador..."
          className="w-full bg-white border border-stone-200 rounded-xl pl-10 pr-3 py-3 text-sm outline-none focus:border-red-600"
        />
      </div>

      <button onClick={onAddNewPlayer} className="w-full border-2 border-dashed border-stone-300 rounded-xl py-3 flex items-center justify-center gap-2 text-red-600 font-bold text-sm bg-white/50">
        <Plus size={16} /> Adicionar novo jogador
      </button>

      <div className="flex items-center justify-between px-0.5">
        <p className="text-xs font-semibold text-stone-500">{selectedIds.length} selecionado(s)</p>
        <p className="text-xs text-stone-400">recomendado: 5 a 10</p>
      </div>

      {data.players.length === 0 ? (
        <p className="text-sm text-stone-400 text-center py-8">Nenhum jogador cadastrado ainda. Toque em "Adicionar novo jogador" acima.</p>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-stone-400 text-center py-8">Nenhum jogador encontrado para "{searchQuery}".</p>
      ) : (
        <div className="space-y-1.5 max-h-[42vh] overflow-y-auto -mx-1 px-1">
          {filtered.map((p) => {
            const sel = selectedIds.includes(p.id);
            return (
              <button
                key={p.id}
                onClick={() => toggleSelected(p.id)}
                className={`w-full flex items-center gap-3 rounded-xl p-2.5 border transition-colors ${sel ? "bg-red-50 border-red-200" : "bg-white border-stone-200"}`}
              >
                <div className="relative flex-shrink-0">
                  <div className="w-10 h-10 rounded-full bg-stone-200 flex items-center justify-center text-xs font-bold text-stone-600">
                    {initials(p.name)}
                  </div>
                  {sel && (
                    <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-red-600 border-2 border-white flex items-center justify-center">
                      <Check size={11} className="text-white" strokeWidth={3} />
                    </div>
                  )}
                </div>
                <span className="text-sm font-bold text-stone-900 flex-1 text-left truncate">{p.name}</span>
                <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 ${sel ? "bg-red-600 border-red-600" : "bg-white border-stone-300"}`}>
                  {sel && <Check size={13} className="text-white" strokeWidth={3} />}
                </div>
              </button>
            );
          })}
        </div>
      )}

      <div className="pt-1">
        <label className="text-xs text-stone-500 font-semibold">Valor da aposta (por pessoa)</label>
        <input
          type="number" inputMode="decimal" value={betValueInput} onChange={(e) => setBetValueInput(e.target.value)}
          placeholder={String(data.lastBetValue)}
          className="w-full mt-1 bg-white border border-stone-200 rounded-xl px-3 py-3 text-stone-900 outline-none focus:border-red-600"
        />
      </div>

      {showValidation && (
        <div className="flex items-center gap-2 bg-red-50 text-red-600 text-sm font-semibold rounded-lg px-3 py-2.5">
          <AlertCircle size={16} className="flex-shrink-0" />
          Antes de iniciar a partida, selecione os jogadores.
        </div>
      )}

      <button
        onClick={attemptStartMatch}
        onAnimationEnd={() => setShake(false)}
        style={shake ? { animation: "pontinho-shake 0.4s" } : undefined}
        className="w-full bg-red-600 text-white font-extrabold py-3.5 rounded-2xl mb-4"
      >
        Começar partida
      </button>
    </div>
  );
}

// =================== TAB: JOGO (ativa) ===================
function JogoTab({
  data, activeMatch, getPlayer, openRoundModal, openLateModal,
  expandedPlayers, setExpandedPlayers, elimAlert, elimIndex, setElimIndex, setElimAlert,
  justFinished, iniciarNovoJogoMesmosJogadores, acrescentarNovoJogadorFimDePartida, acertarContasFimDePartida, goHome, onCancelMatch,
}) {
  const finishedBanner = justFinished && data.matches.find((m) => m.id === justFinished);

  if (elimAlert && elimAlert.length > 0) {
    const current = elimAlert[elimIndex];
    const isLast = elimIndex === elimAlert.length - 1;
    return (
      <div className="fixed inset-0 z-30 bg-stone-900/95 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl p-8 text-center w-full max-w-xs border-t-[6px] border-red-600">
          {elimAlert.length > 1 && (
            <p className="text-[11px] font-bold text-stone-400 mb-2">{elimIndex + 1} de {elimAlert.length} eliminados nesta rodada</p>
          )}
          <p className="text-[11px] font-bold text-red-600 uppercase tracking-wider mb-3">Eliminado!</p>
          <p className="text-2xl font-black text-stone-900 mb-2">{current.name}</p>
          <p className="text-sm text-stone-500 mb-1">saiu com</p>
          <p className="text-6xl font-black text-red-600 leading-none mb-1 tabular-nums">{current.finalScore}</p>
          <p className="text-xs text-stone-400 mb-5">pontos</p>
          <button
            onClick={() => (isLast ? (setElimAlert(null), setElimIndex(0)) : setElimIndex((i) => i + 1))}
            className="w-full bg-red-600 text-white font-extrabold py-3 rounded-xl"
          >
            {isLast ? "Continuar →" : "Próximo →"}
          </button>
        </div>
      </div>
    );
  }

  if (finishedBanner) {
    const winner = getPlayer(finishedBanner.winnerId);
    const n = finishedBanner.participants.length;
    const pot = finishedBanner.betValue * n;
    return (
      <div className="fixed inset-0 z-30 bg-stone-900 flex flex-col items-center justify-center text-center p-7">
        <span className="text-6xl mb-1">🏆</span>
        <p className="text-[11px] font-bold text-white/45 uppercase tracking-widest mb-2">Vencedor!</p>
        <p className="text-4xl font-black text-white leading-tight mb-4">{winner.name}</p>
        <p className="text-sm text-white/45 mb-1">leva o bolo de</p>
        <p className="text-5xl font-black text-green-500 mb-9 tabular-nums">{formatMoney(pot)}</p>
        <div className="w-full max-w-xs space-y-2.5">
          <button onClick={iniciarNovoJogoMesmosJogadores} className="w-full bg-red-600 text-white font-extrabold py-3.5 rounded-2xl flex items-center justify-center gap-2">
            <RefreshCw size={17} /> Iniciar novo jogo
          </button>
          <button onClick={acrescentarNovoJogadorFimDePartida} className="w-full bg-white/10 text-white font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 border border-white/20">
            <UserPlus size={17} /> Acrescentar novo jogador
          </button>
          <button onClick={acertarContasFimDePartida} className="w-full bg-white/10 text-white font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 border border-white/20">
            <Wallet size={17} /> Acertar as contas
          </button>
        </div>
      </div>
    );
  }

  if (!activeMatch) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20 text-center p-6">
        <span className="text-5xl">🃏</span>
        <p className="text-stone-500 text-sm">Nenhuma partida em andamento</p>
        <button onClick={goHome} className="text-red-600 font-bold text-sm">Voltar ao início</button>
      </div>
    );
  }

  const sorted = [...activeMatch.participants].sort((a, b) => {
    if (a.eliminated !== b.eliminated) return a.eliminated ? 1 : -1;
    return a.score - b.score;
  });
  const eliminatedSorted = sorted.filter((p) => p.eliminated);
  const activeSorted = sorted.filter((p) => !p.eliminated);
  const pot = activeMatch.betValue * activeMatch.participants.length;

  function PlayerRow({ p, dimmed }) {
    const pl = getPlayer(p.playerId);
    const tier = scoreTier(p.score);
    const expanded = !!expandedPlayers[p.playerId];
    const history = getRoundHistory(activeMatch, p.playerId);
    return (
      <div className={`bg-white rounded-lg shadow-sm overflow-hidden ${dimmed ? "opacity-60" : ""}`}>
        <button
          onClick={() => setExpandedPlayers((s) => ({ ...s, [p.playerId]: !s[p.playerId] }))}
          className="w-full flex items-stretch text-left"
        >
          <div className={`w-[5px] flex-shrink-0 ${dimmed ? "bg-stone-300" : tier.stripe}`} />
          <div className="flex-1 px-4 py-3 flex items-center gap-2.5">
            <div className="flex-1 min-w-0">
              <p className={`text-[15px] font-bold truncate ${dimmed ? "text-stone-500 line-through" : "text-stone-900"}`}>{pl.name}</p>
              <p className={`text-xs font-semibold mt-0.5 ${dimmed ? "text-stone-400" : tier.text}`}>
                {dimmed ? "Eliminado" : tier.label} {p.lateEntry && <span className="text-stone-400 font-medium">· entrada tardia</span>}
              </p>
            </div>
            <span className={`text-[30px] font-extrabold tabular-nums leading-none flex-shrink-0 ${dimmed ? "text-stone-400" : tier.text}`}>{p.score}</span>
            <ChevronDown size={16} className={`text-stone-300 flex-shrink-0 transition-transform ${expanded ? "rotate-180" : ""}`} />
          </div>
        </button>
        {expanded && (
          <div className="px-4 pb-3 pt-1 border-t border-stone-100">
            {history.length === 0 ? (
              <p className="text-xs text-stone-400 py-2">Ainda sem rodadas registradas.</p>
            ) : (
              <div className="space-y-1 pt-2">
                {history.map((h) => (
                  <div key={h.roundNumber} className="flex items-center justify-between text-xs">
                    <span className="text-stone-500 font-medium">Rodada {h.roundNumber}</span>
                    <span className="text-stone-700 font-bold tabular-nums">+{h.pts} pts</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="bg-stone-900 -mx-4 -mt-4 px-6 pt-6 pb-5 mb-1">
        <p className="text-[11px] font-bold text-white/45 uppercase tracking-wider">Rodada {activeMatch.rounds.length + 1}</p>
        <p className="text-xl font-extrabold text-white leading-tight">Partida de hoje</p>
        <div className="flex gap-1.5 items-center text-[13px] text-white/45 mt-0.5">
          <span>{formatMoney(activeMatch.betValue)} por pessoa</span><span>·</span><span>{formatMoney(pot)} no bolo</span>
        </div>
      </div>

      <div className="space-y-2 p-4 pt-0 pb-0">
        {activeSorted.map((p) => <PlayerRow key={p.playerId} p={p} dimmed={false} />)}

        {eliminatedSorted.length > 0 && (
          <div className="pt-2 mt-1 border-t border-dashed border-stone-300 space-y-1.5">
            <p className="text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-1">Eliminados</p>
            {eliminatedSorted.map((p) => <PlayerRow key={p.playerId} p={p} dimmed={true} />)}
          </div>
        )}
      </div>

      <div className="px-4 pt-2 pb-4 space-y-1.5">
        <button onClick={openRoundModal} className="w-full bg-red-600 text-white font-extrabold py-4 rounded-2xl">Nova rodada</button>
        <button onClick={openLateModal} className="w-full bg-transparent text-stone-500 font-semibold py-2 text-[13px]">+ Adicionar jogador</button>
        <button onClick={onCancelMatch} className="w-full bg-transparent text-stone-400 font-semibold py-2 text-[13px]">Iniciar nova partida</button>
      </div>
    </div>
  );
}

// =================== TAB: JOGADORES ===================
function JogadoresTab({
  data, newName, setNewName, newPix, setNewPix, handleAddPlayer,
  editingId, editName, setEditName, editPix, setEditPix, startEdit, saveEdit, setEditingId, deletePlayerConfirm,
}) {
  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl p-3 space-y-2 shadow-sm">
        <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Nome do jogador"
          className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-red-600" />
        <input value={newPix} onChange={(e) => setNewPix(e.target.value)} placeholder="Chave Pix (opcional)"
          className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-red-600" />
        <button onClick={handleAddPlayer} disabled={!newName.trim()}
          className="w-full bg-red-600 disabled:bg-stone-300 disabled:text-stone-500 text-white font-bold py-2 rounded-lg flex items-center justify-center gap-2">
          <Plus size={16} /> Cadastrar
        </button>
      </div>

      <div className="space-y-2">
        {data.players.length === 0 && <p className="text-sm text-stone-400 text-center py-6">Nenhum jogador cadastrado.</p>}
        {data.players.map((p) => (
          <div key={p.id} className="bg-white rounded-xl p-3 shadow-sm">
            {editingId === p.id ? (
              <div className="space-y-2">
                <input value={editName} onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-red-600" />
                <input value={editPix} onChange={(e) => setEditPix(e.target.value)} placeholder="Chave Pix"
                  className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-red-600" />
                <div className="flex gap-2">
                  <button onClick={saveEdit} className="flex-1 bg-red-600 text-white font-bold py-2 rounded-lg text-sm">Salvar</button>
                  <button onClick={() => setEditingId(null)} className="flex-1 bg-stone-200 text-stone-600 py-2 rounded-lg text-sm">Cancelar</button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-stone-200 flex items-center justify-center text-xs font-bold text-stone-600">{initials(p.name)}</div>
                  <div>
                    <p className="text-sm font-bold">{p.name}</p>
                    {p.pix && <p className="text-xs text-stone-400">Pix: {p.pix}</p>}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => startEdit(p)} className="text-stone-400 p-1"><Pencil size={16} /></button>
                  <button onClick={() => deletePlayerConfirm(p.id)} className="text-red-500 p-1"><Trash2 size={16} /></button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// =================== TAB: FINANCEIRO ===================
function FinanceiroTab({ balances, getPlayer, openSettlePreview }) {
  const sorted = [...balances].sort((a, b) => b.amount - a.amount);
  return (
    <div className="space-y-4">
      {sorted.length === 0 ? (
        <p className="text-sm text-stone-400 text-center py-6">Tudo certo — não há saldos pendentes.</p>
      ) : (
        <div className="space-y-2">
          {sorted.map((b) => {
            const p = getPlayer(b.playerId);
            const positive = b.amount > 0.005;
            const neutral = Math.abs(b.amount) < 0.005;
            return (
              <div key={b.playerId} className="flex items-center justify-between bg-white rounded-xl p-3 shadow-sm">
                <span className="text-sm font-bold">{p.name}</span>
                <span className={`font-extrabold text-sm tabular-nums ${neutral ? "text-stone-400" : positive ? "text-green-600" : "text-red-600"}`}>
                  {positive ? "+" : ""}{formatMoney(b.amount)}
                </span>
              </div>
            );
          })}
        </div>
      )}
      <button onClick={openSettlePreview} disabled={sorted.length === 0}
        className="w-full bg-red-600 disabled:bg-stone-300 disabled:text-stone-500 text-white font-extrabold py-3.5 rounded-2xl flex items-center justify-center gap-2">
        <ArrowRightLeft size={18} /> Acertar contas
      </button>
    </div>
  );
}

// =================== TAB: HISTORICO ===================
function HistoricoTab({ data, getPlayer, expandedMatchId, setExpandedMatchId, expandedGroups, setExpandedGroups, histSubTab, setHistSubTab }) {
  const finishedMatches = [...data.matches].filter((m) => m.status === "finished").sort((a, b) => (b.endDate || b.date) - (a.endDate || a.date));
  const settlements = [...data.settlements].sort((a, b) => b.date - a.date);

  const groups = [];
  finishedMatches.forEach((m) => {
    const label = dateLabel(m.endDate || m.date);
    let g = groups.find((g) => g.label === label);
    if (!g) { g = { label, matches: [] }; groups.push(g); }
    g.matches.push(m);
  });

  function isOpen(label, idx) {
    if (label in expandedGroups) return expandedGroups[label];
    return idx === 0; // grupo mais recente aberto por padrão
  }
  function toggleGroup(label, idx) {
    setExpandedGroups((s) => ({ ...s, [label]: !isOpen(label, idx) }));
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {["partidas", "acertos"].map((s) => (
          <button key={s} onClick={() => setHistSubTab(s)}
            className={`flex-1 py-2 rounded-lg text-sm font-bold capitalize ${histSubTab === s ? "bg-red-600 text-white" : "bg-white text-stone-500 shadow-sm"}`}>
            {s}
          </button>
        ))}
      </div>

      {histSubTab === "partidas" && (
        <div className="space-y-3">
          {groups.length === 0 && <p className="text-sm text-stone-400 text-center py-6">Nenhuma partida finalizada ainda.</p>}
          {groups.map((g, idx) => {
            const open = isOpen(g.label, idx);
            return (
              <div key={g.label}>
                <button onClick={() => toggleGroup(g.label, idx)} className="w-full flex items-center justify-between py-1.5">
                  <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">{g.label} · {g.matches.length}</span>
                  {open ? <ChevronUp size={15} className="text-stone-400" /> : <ChevronDown size={15} className="text-stone-400" />}
                </button>
                {open && (
                  <div className="space-y-2">
                    {g.matches.map((m) => {
                      const winner = getPlayer(m.winnerId);
                      const expanded = expandedMatchId === m.id;
                      const pot = m.betValue * m.participants.length;
                      return (
                        <div key={m.id} className="bg-white rounded-xl p-3 shadow-sm">
                          <button onClick={() => setExpandedMatchId(expanded ? null : m.id)} className="w-full flex items-center justify-between">
                            <div className="text-left">
                              <p className="text-sm font-bold"><Trophy size={14} className="inline text-red-600 mr-1" />{winner.name}</p>
                              <p className="text-xs text-stone-400">{timeLabel(m.endDate || m.date)} · {formatMoney(pot)} · {m.participants.length} jogadores</p>
                            </div>
                            {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                          </button>
                          {expanded && (
                            <div className="mt-3 pt-3 border-t border-stone-100 space-y-1">
                              {m.participants.map((p) => (
                                <div key={p.playerId} className="flex justify-between text-xs">
                                  <span className={p.playerId === m.winnerId ? "text-red-600 font-bold" : "text-stone-500"}>{getPlayer(p.playerId).name}</span>
                                  <span className="text-stone-400">{p.score} pts</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {histSubTab === "acertos" && (
        <div className="space-y-2">
          {settlements.length === 0 && <p className="text-sm text-stone-400 text-center py-6">Nenhum acerto de contas realizado ainda.</p>}
          {settlements.map((s) => (
            <div key={s.id} className="bg-white rounded-xl p-3 shadow-sm">
              <p className="text-xs text-stone-400 mb-2">{dateLabel(s.date)} às {timeLabel(s.date)}</p>
              {s.transactions.length === 0 ? (
                <p className="text-sm text-stone-500">Nenhuma transferência necessária.</p>
              ) : (
                s.transactions.map((t, i) => (
                  <p key={i} className="text-sm">
                    <span className="text-red-600 font-semibold">{getPlayer(t.from).name}</span>
                    <span className="text-stone-400"> paga </span>
                    <span className="text-green-600 font-bold">{formatMoney(t.amount)}</span>
                    <span className="text-stone-400"> para </span>
                    <span className="font-semibold">{getPlayer(t.to).name}</span>
                  </p>
                ))
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// =================== TAB: REGRAS (somente leitura) ===================
function RegrasTab({ data, onOpenFaq }) {
  return (
    <div className="space-y-3">
      <div className="bg-white rounded-xl p-4 shadow-sm">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
          {data.rules}
        </ReactMarkdown>
      </div>

      <button onClick={onOpenFaq} className="w-full bg-white text-stone-900 rounded-2xl px-5 py-4 flex items-center gap-3.5 shadow-sm border border-stone-200">
        <div className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center flex-shrink-0">
          <HelpCircle size={20} className="text-stone-700" />
        </div>
        <span className="font-extrabold text-[16px] flex-1 text-left">Perguntas Frequentes</span>
        <ChevronRight size={20} className="text-stone-300" />
      </button>

      <p className="text-xs text-stone-400 text-center">As regras são definidas no código do app e não podem ser editadas aqui.</p>
    </div>
  );
}

function FaqTab({ data }) {
  const [openKey, setOpenKey] = useState(null);

  function parseFaq(text) {
    const lines = text.split('\n');
    const sections = [];
    let currentSection = null;
    let currentQuestion = null;
    let currentAnswer = [];

    function flushQuestion() {
      if (currentQuestion && currentSection) {
        currentSection.items.push({ question: currentQuestion, answer: currentAnswer.join('\n').trim() });
        currentQuestion = null;
        currentAnswer = [];
      }
    }
    function flushSection() {
      flushQuestion();
      if (currentSection && currentSection.items.length > 0) sections.push(currentSection);
      currentSection = null;
    }

    for (const line of lines) {
      if (line.startsWith('## ')) {
        flushSection();
        currentSection = { title: line.replace('## ', ''), items: [] };
      } else if (/^\*\*\d+\./.test(line)) {
        flushQuestion();
        currentQuestion = line.replace(/^\*\*/, '').replace(/\*\*$/, '');
      } else if (currentQuestion) {
        currentAnswer.push(line);
      }
    }
    flushSection();
    return sections;
  }

  const sections = parseFaq(data.faq);

  return (
    <div className="space-y-4">
      {sections.map((section, sIdx) => (
        <div key={sIdx}>
          <p className="text-xs font-bold text-stone-500 uppercase tracking-wider mb-2 px-1">{section.title}</p>
          <div className="bg-white rounded-xl shadow-sm overflow-hidden divide-y divide-stone-100">
            {section.items.map((item, iIdx) => {
              const key = `${sIdx}-${iIdx}`;
              const isOpen = openKey === key;
              return (
                <div key={iIdx}>
                  <button
                    onClick={() => setOpenKey(isOpen ? null : key)}
                    className="w-full flex items-start justify-between px-4 py-3.5 text-left gap-2"
                  >
                    <span className="text-sm font-semibold text-stone-900 flex-1">{item.question}</span>
                    {isOpen
                      ? <ChevronUp size={16} className="text-stone-400 flex-shrink-0 mt-0.5" />
                      : <ChevronDown size={16} className="text-stone-400 flex-shrink-0 mt-0.5" />}
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 text-sm text-stone-600 leading-relaxed">
                      <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                        {item.answer}
                      </ReactMarkdown>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

// =================== MODAL: NOVA RODADA ===================
function RoundModal({ match, getPlayer, roundInputs, setRoundInputs, bateuSet, toggleBateu, onClose, onSave }) {
  const activePs = match.participants.filter((p) => !p.eliminated);
  return (
    <div className="fixed inset-0 z-20 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/55" onClick={onClose} />
      <div className="relative bg-white w-full max-w-md rounded-t-3xl flex flex-col max-h-[88%]" style={{ animation: "pontinho-slideup 0.25s cubic-bezier(0.32,0.72,0,1)" }}>
        <div className="px-6 pt-3 pb-3.5 border-b border-stone-100 flex-shrink-0">
          <div className="w-9 h-1 bg-stone-200 rounded-full mx-auto mb-3.5" />
          <h3 className="text-lg font-extrabold text-stone-900">Rodada {match.rounds.length + 1} — Pontos</h3>
          <p className="text-[13px] text-stone-400 mt-0.5">Insira os pontos desta rodada</p>
        </div>
        <div className="flex-1 overflow-y-auto px-6">
          {activePs.map((p) => {
            const pl = getPlayer(p.playerId);
            const bateu = !!bateuSet[p.playerId];
            return (
              <div key={p.playerId} className="flex items-center gap-2.5 py-3 border-b border-stone-50">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-stone-900 truncate">{pl.name}</p>
                  <p className="text-xs text-stone-400 mt-0.5">{p.score} pts acumulados</p>
                </div>
                <button onClick={() => toggleBateu(p.playerId)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold flex-shrink-0 whitespace-nowrap ${bateu ? "bg-green-600 text-white" : "bg-transparent text-stone-400 border-2 border-stone-200"}`}>
                  Bateu
                </button>
                <input type="number" inputMode="numeric" disabled={bateu} value={roundInputs[p.playerId] ?? ""}
                  onChange={(e) => setRoundInputs((r) => ({ ...r, [p.playerId]: e.target.value }))} placeholder="0"
                  className={`w-[60px] h-11 rounded-lg border-2 text-center font-extrabold text-lg outline-none flex-shrink-0 ${bateu ? "bg-green-50 border-green-200 text-green-600" : "bg-white border-stone-200 text-stone-900 focus:border-red-600"}`} />
              </div>
            );
          })}
        </div>
        <div className="px-6 py-4 flex-shrink-0">
          <button onClick={onSave} className="w-full bg-red-600 text-white font-extrabold py-3.5 rounded-2xl">Salvar rodada</button>
        </div>
      </div>
    </div>
  );
}

// =================== MODAL: ENTRADA TARDIA ===================
function LateModal({ data, activeMatch, lateMode, setLateMode, lateSelectedId, setLateSelectedId, lateName, setLateName, latePix, setLatePix, onClose, onConfirm }) {
  const participantIds = activeMatch.participants.map((p) => p.playerId);
  const available = data.players.filter((p) => !participantIds.includes(p.id));
  const activePs = activeMatch.participants.filter((p) => !p.eliminated);
  const entryScore = activePs.length ? Math.max(...activePs.map((p) => p.score)) : 0;
  const selectedPlayer = lateMode === "select" ? data.players.find((p) => p.id === lateSelectedId) : null;

  return (
    <div className="fixed inset-0 z-20 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/55" onClick={onClose} />
      <div className="relative bg-white w-full max-w-md rounded-t-3xl flex flex-col max-h-[85%]" style={{ animation: "pontinho-slideup 0.25s cubic-bezier(0.32,0.72,0,1)" }}>
        <div className="px-6 pt-3 pb-3.5 border-b border-stone-100 flex-shrink-0">
          <div className="w-9 h-1 bg-stone-200 rounded-full mx-auto mb-3.5" />
          <h3 className="text-lg font-extrabold text-stone-900">Adicionar jogador</h3>
          <p className="text-[13px] text-stone-400 mt-0.5">Entrada tardia na partida</p>
        </div>
        <div className="flex-1 overflow-y-auto px-6">
          <div className="flex gap-2 my-3">
            <button onClick={() => setLateMode("select")} className={`flex-1 py-2 rounded-lg text-sm font-bold ${lateMode === "select" ? "bg-red-600 text-white" : "bg-stone-100 text-stone-500"}`}>Já cadastrado</button>
            <button onClick={() => setLateMode("new")} className={`flex-1 py-2 rounded-lg text-sm font-bold ${lateMode === "new" ? "bg-red-600 text-white" : "bg-stone-100 text-stone-500"}`}>Novo jogador</button>
          </div>
          {lateMode === "select" ? (
            available.length === 0 ? (
              <p className="text-center text-stone-400 text-sm py-7">Nenhum jogador disponível</p>
            ) : (
              available.map((p) => (
                <div key={p.id} className="flex items-center py-3.5 border-b border-stone-50 gap-3">
                  <span className="flex-1 text-[15px] font-bold text-stone-900">{p.name}</span>
                  <button onClick={() => setLateSelectedId(p.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold border-2 flex-shrink-0 ${lateSelectedId === p.id ? "bg-green-50 text-green-600 border-green-200" : "bg-white text-stone-400 border-stone-200"}`}>
                    {lateSelectedId === p.id ? "Selecionado" : "Selecionar"}
                  </button>
                </div>
              ))
            )
          ) : (
            <div className="space-y-2 py-2">
              <input value={lateName} onChange={(e) => setLateName(e.target.value)} placeholder="Nome"
                className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-red-600" />
              <input value={latePix} onChange={(e) => setLatePix(e.target.value)} placeholder="Chave Pix (opcional)"
                className="w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-red-600" />
            </div>
          )}
          {(selectedPlayer || (lateMode === "new" && lateName.trim())) && (
            <div className="py-5 text-center border-t border-stone-100 mt-2">
              <p className="text-sm text-stone-500 mb-1"><strong className="text-stone-900">{selectedPlayer ? selectedPlayer.name : lateName.trim()}</strong> entrará com</p>
              <p className="text-5xl font-black text-red-600 leading-none mb-1 tabular-nums">{entryScore}</p>
              <p className="text-xs text-stone-400">pontos (igual ao último colocado)</p>
            </div>
          )}
        </div>
        <div className="px-6 py-4 flex-shrink-0">
          <button onClick={onConfirm} disabled={lateMode === "select" ? !lateSelectedId : !lateName.trim()}
            className="w-full bg-red-600 disabled:bg-stone-300 disabled:text-stone-500 text-white font-extrabold py-3.5 rounded-2xl">
            Confirmar entrada
          </button>
        </div>
      </div>
    </div>
  );
}

// =================== MODAL: ACERTAR CONTAS ===================
function SettleModal({ txs, getPlayer, onClose, onConfirm }) {
  return (
    <div className="fixed inset-0 z-20 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/55" onClick={onClose} />
      <div className="relative bg-white w-full max-w-md rounded-t-3xl flex flex-col max-h-[85%]" style={{ animation: "pontinho-slideup 0.25s cubic-bezier(0.32,0.72,0,1)" }}>
        <div className="px-6 pt-3 pb-3.5 border-b border-stone-100 flex-shrink-0">
          <div className="w-9 h-1 bg-stone-200 rounded-full mx-auto mb-3.5" />
          <h3 className="text-lg font-extrabold text-stone-900">Confirmar acerto</h3>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-3">
          {txs.length === 0 ? (
            <p className="text-sm text-stone-500 py-4">Nenhuma transferência necessária — os saldos se cancelam.</p>
          ) : (
            <div className="space-y-2">
              {txs.map((t, i) => {
                const from = getPlayer(t.from);
                const to = getPlayer(t.to);
                return (
                  <div key={i} className="bg-stone-50 rounded-xl p-3">
                    <p className="text-sm">
                      <span className="text-red-600 font-bold">{from.name}</span>
                      <span className="text-stone-500"> paga </span>
                      <span className="text-green-600 font-extrabold">{formatMoney(t.amount)}</span>
                      <span className="text-stone-500"> para </span>
                      <span className="font-bold text-stone-900">{to.name}</span>
                    </p>
                    {to.pix && <p className="text-xs text-stone-400 mt-1">Pix de {to.name}: {to.pix}</p>}
                  </div>
                );
              })}
            </div>
          )}
          <p className="text-xs text-stone-400 mt-3 pb-2">Ao confirmar, esses saldos serão marcados como acertados e o histórico ficará registrado.</p>
        </div>
        <div className="px-6 py-4 flex-shrink-0">
          <button onClick={onConfirm} className="w-full bg-red-600 text-white font-extrabold py-3.5 rounded-2xl">Confirmar acerto</button>
        </div>
      </div>
    </div>
  );
}

// =================== MODAL: CANCELAR PARTIDA ===================
function CancelMatchModal({ onClose, onConfirm }) {
  return (
    <div className="fixed inset-0 z-20 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/55" onClick={onClose} />
      <div className="relative bg-white w-full max-w-md rounded-t-3xl flex flex-col" style={{ animation: "pontinho-slideup 0.25s cubic-bezier(0.32,0.72,0,1)" }}>
        <div className="px-6 pt-3 pb-3.5 border-b border-stone-100">
          <div className="w-9 h-1 bg-stone-200 rounded-full mx-auto mb-3.5" />
          <h3 className="text-lg font-extrabold text-stone-900">Iniciar nova partida?</h3>
          <p className="text-[13px] text-stone-400 mt-0.5">Esta ação não pode ser desfeita</p>
        </div>
        <div className="px-6 py-4">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
            <p className="text-sm font-semibold text-amber-800">Atenção</p>
            <p className="text-sm text-amber-700 mt-1">A partida em andamento será <strong>descartada</strong> e não será contabilizada no financeiro. Os jogadores e suas pontuações atuais serão perdidos.</p>
          </div>
          <div className="space-y-2">
            <button onClick={onConfirm} className="w-full bg-red-600 text-white font-extrabold py-3.5 rounded-2xl">Confirmar e iniciar nova</button>
            <button onClick={onClose} className="w-full bg-stone-100 text-stone-600 font-bold py-3.5 rounded-2xl">Voltar à partida</button>
          </div>
        </div>
      </div>
    </div>
  );
}