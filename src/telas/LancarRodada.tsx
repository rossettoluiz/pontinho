import { useEffect, useRef, useState } from "react";
import { AlertCircle, ArrowDown, Check, Delete, X } from "lucide-react";
import { FundoDeFeltro } from "../componentes/Naipe";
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

  // As teclas encolhem um pouco em telas baixas, para sobrar espaço para os nomes.
  const botao = "h-[clamp(46px,7dvh,58px)] rounded-[20px] font-bold text-[28px] border border-white shadow-[0_3px_8px_rgb(20_20_30/0.16)] active:bg-[#c9d0cc] flex items-center justify-center";

  return (
    <div className="tela fixed inset-x-0 top-0 z-20 isolate overflow-hidden text-feltro-tinta flex flex-col max-w-md mx-auto sem-selecao" role="dialog" aria-modal="true" aria-label={titulo}>
      <FundoDeFeltro />
      <div className="flex items-center gap-3 px-4 pb-1.5 topo-seguro flex-shrink-0">
        <button onClick={onFechar} aria-label="Fechar" className="vidro w-[52px] h-[52px] rounded-full flex items-center justify-center flex-shrink-0"><X size={25} /></button>
        <div className="flex-1 min-w-0">
          <p className="text-[25px] leading-tight font-extrabold">{titulo}</p>
          <p className="text-[17px] leading-tight">Quem bateu e quantos pontos</p>
        </div>
      </div>

      <div ref={lista} className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-2 space-y-1.5">
        {linhas.map((l) => {
          const bateu = r.bateuId === l.id;
          const valor = r.valores[l.id] ?? "";
          const depois = l.antes + (bateu ? 0 : Number(valor));
          const estoura = depois > LIMITE_PONTOS;
          const emFoco = foco === l.id;
          return (
            <div key={l.id} data-linha={l.id}
              className={`carta flex items-center gap-2 rounded-[18px] border-[3px] pl-3 pr-1 h-[60px] ${emFoco ? "border-marca" : "border-transparent"}`}>
              <button onClick={() => setFoco(l.id)} className="flex-1 min-w-0 h-full text-left">
                <span className="block text-[21px] leading-tight font-bold truncate">{l.nome}</span>
                <span className={`block text-[17px] leading-tight tabular-nums whitespace-nowrap ${estoura ? "text-alerta font-bold" : "text-apoio"}`}>
                  {bateu ? `fica com ${l.antes}` : !valor ? `tem ${l.antes}` : (
                    <><span className={estoura ? "max-[379px]:hidden" : ""}>{l.antes} + {Number(valor)} </span>= {depois}{estoura && ", estoura"}</>
                  )}
                </span>
              </button>
              <button onClick={() => marcarBateu(l.id)} aria-pressed={bateu}
                className={`h-[46px] px-3 rounded-full text-lg font-bold border-2 flex items-center gap-1 flex-shrink-0 ${bateu ? "bg-tinta border-tinta text-white" : "border-[#7b8088]"}`}>
                {bateu && <Check size={18} strokeWidth={3.5} />}Bateu
              </button>
              <button onClick={() => setFoco(l.id)} aria-label={`Pontos de ${l.nome}: ${bateu ? 0 : valor || "vazio"}`} data-valor={l.id}
                className={"w-[58px] self-stretch text-[30px] font-extrabold tabular-nums flex-shrink-0"}>
                {bateu ? "0" : valor || "–"}
              </button>
            </div>
          );
        })}
      </div>

      <div className="px-2.5 base-segura flex-shrink-0">
        <div className="vidro rounded-[34px] p-2.5">
        {aviso && (
          <p role="alert" className="flex items-center gap-2 text-alerta text-lg leading-snug font-semibold px-2 pb-2">
            <AlertCircle size={22} className="flex-shrink-0" /> {aviso}
          </p>
        )}
        <div className="grid grid-cols-4 gap-2 mb-2.5" data-teclado>
          {["1", "2", "3", "apagar", "4", "5", "6", "avancar", "7", "8", "9", "0"].map((t) =>
            t === "apagar" ? (
              <button key={t} onClick={apagar} aria-label="Apagar" className={`${botao} bg-[#dde2df]`}><Delete size={28} /></button>
            ) : t === "avancar" ? (
              <button key={t} onClick={avancar} aria-label="Próximo jogador" className={`${botao} bg-[#dde2df]`}><ArrowDown size={28} /></button>
            ) : (
              <button key={t} onClick={() => digitar(t)} className={`${botao} bg-white`}>{t}</button>
            ))}
        </div>
        <button onClick={salvar} className="principal !min-h-16">Salvar rodada</button>
        </div>
      </div>
    </div>
  );
}
