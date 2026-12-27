import { useEffect, useRef, useState } from "react";
import { AlertCircle, ArrowDown, Delete, X } from "lucide-react";
import { LIMITE_PONTOS } from "../lib/jogo";
import { guardarRascunho, lerRascunho, type Rascunho } from "../lib/armazenamento";

export type LinhaRodada = { id: string; nome: string; antes: number };

/**
 * Lançamento dos pontos. Usa um teclado próprio em vez do teclado do celular:
 * nada cobre a tela, não há zoom e o botão de salvar fica sempre à vista.
 */
export function LancarRodada({ titulo, chave, linhas, inicial, onFechar, onSalvar }: {
  titulo: string;
  /** Identifica o rascunho desta rodada. */
  chave: string;
  linhas: LinhaRodada[];
  inicial?: Rascunho;
  onFechar: () => void;
  onSalvar: (pontos: Record<string, number>, bateuId: string) => void;
}) {
  const [r, setR] = useState<Rascunho>(() => lerRascunho(chave) ?? inicial ?? { valores: {}, bateuId: null });
  const [foco, setFoco] = useState(linhas[0]?.id);
  const [aviso, setAviso] = useState("");
  const lista = useRef<HTMLDivElement>(null);

  useEffect(() => {
    lista.current?.querySelector(`[data-linha="${foco}"]`)?.scrollIntoView({ block: "nearest" });
  }, [foco]);

  const falta = (id: string, x = r) => id !== x.bateuId && !x.valores[id];
  const mudar = (novo: Rascunho) => { setR(novo); setAviso(""); guardarRascunho(chave, novo); };

  function proximoVazio(depoisDe: string, x = r) {
    const i = linhas.findIndex((l) => l.id === depoisDe);
    return [...linhas.slice(i + 1), ...linhas.slice(0, i)].find((l) => falta(l.id, x))?.id;
  }

  function marcarBateu(id: string) {
    const novo = { valores: { ...r.valores, [id]: "" }, bateuId: r.bateuId === id ? null : id };
    mudar(novo);
    setFoco(novo.bateuId ? proximoVazio(id, novo) ?? id : id);
  }

  function digitar(d: string) {
    if (!foco || foco === r.bateuId) return;
    const valor = String(Number((r.valores[foco] ?? "") + d));
    if (valor.length <= 3) mudar({ ...r, valores: { ...r.valores, [foco]: valor } });
  }

  function apagar() {
    if (foco) mudar({ ...r, valores: { ...r.valores, [foco]: (r.valores[foco] ?? "").slice(0, -1) } });
  }

  function avancar() {
    const i = linhas.findIndex((l) => l.id === foco);
    setFoco(proximoVazio(foco) ?? linhas[(i + 1) % linhas.length].id);
  }

  function salvar() {
    if (!r.bateuId) return setAviso("Marque quem bateu.");
    const vazios = linhas.filter((l) => falta(l.id));
    if (vazios.length) {
      setFoco(vazios[0].id);
      return setAviso(`Faltam os pontos de ${vazios.map((l) => l.nome).join(", ")}.`);
    }
    onSalvar(Object.fromEntries(linhas.map((l) => [l.id, l.id === r.bateuId ? 0 : Number(r.valores[l.id])])), r.bateuId);
  }

  // No computador, o teclado físico também funciona.
  function tecla(e: KeyboardEvent) {
    if (/^\d$/.test(e.key)) digitar(e.key);
    else if (e.key === "Backspace") apagar();
    else if (e.key === "ArrowDown") avancar();
    else if (e.key === "Escape") onFechar();
    else return;
    e.preventDefault();
  }
  const teclaAtual = useRef(tecla);
  useEffect(() => { teclaAtual.current = tecla; });
  useEffect(() => {
    const ouvir = (e: KeyboardEvent) => teclaAtual.current(e);
    window.addEventListener("keydown", ouvir);
    return () => window.removeEventListener("keydown", ouvir);
  }, []);

  const botao = "h-12 rounded-xl font-extrabold text-xl active:bg-stone-300";

  return (
    <div className="tela fixed inset-x-0 top-0 z-20 bg-stone-100 flex flex-col max-w-md mx-auto sem-selecao" role="dialog" aria-modal="true" aria-label={titulo}>
      <div className="bg-stone-900 text-white flex items-center pl-4 pr-1 pb-2 topo-seguro flex-shrink-0">
        <div className="flex-1">
          <p className="font-extrabold">{titulo}</p>
          <p className="text-xs text-white/60">Marque quem bateu e digite os pontos</p>
        </div>
        <button onClick={onFechar} aria-label="Fechar" className="w-12 h-12 flex items-center justify-center"><X size={22} /></button>
      </div>

      <div ref={lista} className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 py-2 space-y-1.5">
        {linhas.map((l) => {
          const bateu = r.bateuId === l.id;
          const valor = r.valores[l.id] ?? "";
          const depois = l.antes + (bateu ? 0 : Number(valor));
          const estoura = depois > LIMITE_PONTOS;
          const emFoco = foco === l.id;
          return (
            <div key={l.id} data-linha={l.id}
              className={`flex items-center gap-2 rounded-xl border-2 bg-white pl-3 pr-1.5 h-[52px] ${emFoco ? "border-red-600" : "border-transparent"}`}>
              <button onClick={() => setFoco(l.id)} className="flex-1 min-w-0 h-full text-left">
                <span className="block text-[15px] leading-tight font-bold text-stone-900 truncate">{l.nome}</span>
                <span className={`block text-xs tabular-nums ${estoura ? "text-red-600 font-bold" : "text-stone-500"}`}>
                  {valor && !bateu ? `${l.antes} → ${depois}${estoura ? " · estoura" : ""}` : `${l.antes} pts`}
                </span>
              </button>
              <button onClick={() => marcarBateu(l.id)} aria-pressed={bateu}
                className={`h-10 px-3.5 rounded-lg text-[13px] font-bold border-2 ${bateu ? "bg-green-600 border-green-600 text-white" : "border-stone-200 text-stone-600"}`}>
                Bateu
              </button>
              <button onClick={() => setFoco(l.id)} aria-label={`Pontos de ${l.nome}: ${bateu ? 0 : valor || "vazio"}`} data-valor={l.id}
                className={`w-14 h-10 rounded-lg text-lg font-extrabold tabular-nums ${bateu ? "bg-green-50 text-green-700" : valor ? "bg-stone-100 text-stone-900" : "bg-stone-100 text-stone-400"}`}>
                {bateu ? "0" : valor || "–"}
              </button>
            </div>
          );
        })}
      </div>

      <div className="bg-white border-t border-stone-200 px-3 pt-2 base-segura flex-shrink-0">
        {aviso && (
          <p role="alert" className="flex items-center gap-2 text-red-700 text-sm font-semibold pb-2">
            <AlertCircle size={16} className="flex-shrink-0" /> {aviso}
          </p>
        )}
        <div className="grid grid-cols-4 gap-1.5 mb-2" data-teclado>
          {["1", "2", "3", "apagar", "4", "5", "6", "avancar", "7", "8", "9", "0"].map((t) =>
            t === "apagar" ? (
              <button key={t} onClick={apagar} aria-label="Apagar" className={`${botao} bg-stone-200 flex items-center justify-center`}><Delete size={22} /></button>
            ) : t === "avancar" ? (
              <button key={t} onClick={avancar} aria-label="Próximo jogador" className={`${botao} bg-stone-200 flex items-center justify-center`}><ArrowDown size={22} /></button>
            ) : (
              <button key={t} onClick={() => digitar(t)} className={`${botao} bg-stone-100 text-stone-900`}>{t}</button>
            ))}
        </div>
        <button onClick={salvar} className="w-full bg-red-600 text-white font-extrabold py-3.5 rounded-2xl">Salvar rodada</button>
      </div>
    </div>
  );
}
