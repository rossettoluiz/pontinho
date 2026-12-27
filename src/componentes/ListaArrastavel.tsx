import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { GripVertical } from "lucide-react";

const ESPERA_MS = 220;      // tempo segurando o nome até ele "soltar" da lista
const TOLERANCIA_PX = 8;    // mexeu mais que isso antes do tempo: é rolagem, não arrasto
const BORDA_PX = 70;        // perto da borda, a tela rola sozinha

type Arrasto = { id: string; de: number; para: number; altura: number };

/** Lista em que se segura um item (ou se puxa a alça) para mudar a ordem. */
export function ListaArrastavel({ ids, nomeDe, onReordenar, children }: {
  ids: string[];
  nomeDe: (id: string) => string;
  onReordenar: (ids: string[]) => void;
  children: (id: string, alca: ReactNode, arrastando: boolean) => ReactNode;
}) {
  const caixa = useRef<HTMLDivElement>(null);
  const itens = useRef(new Map<string, HTMLDivElement>());
  const [arrasto, setArrasto] = useState<Arrasto | null>(null);
  // O gesto em si fica fora do estado do React, para acompanhar o dedo sem redesenhar a lista.
  const g = useRef({
    ativo: false, id: "", timer: 0, quadro: 0, x0: 0, y0: 0, y: 0, rolagem0: 0,
    de: 0, para: 0, centros: [] as number[], ponteiro: -1, soltouAgora: false,
  });

  const rolador = () => caixa.current?.closest<HTMLElement>("[data-rolagem]") ?? null;

  function comecar() {
    const s = g.current;
    const caixas = ids.map((id) => itens.current.get(id)!.getBoundingClientRect());
    s.de = s.para = ids.indexOf(s.id);
    if (s.de < 0) return;
    s.ativo = true;
    s.centros = caixas.map((r) => r.top + r.height / 2);
    s.rolagem0 = rolador()?.scrollTop ?? 0;
    const espaco = caixas.length > 1 ? caixas[1].top - caixas[0].bottom : 0;
    navigator.vibrate?.(15);
    setArrasto({ id: s.id, de: s.de, para: s.de, altura: caixas[s.de].height + espaco });
    s.quadro = requestAnimationFrame(acompanhar);
  }

  function acompanhar() {
    const s = g.current;
    if (!s.ativo) return;
    const r = rolador();
    if (r) {
      const area = r.getBoundingClientRect();
      if (s.y < area.top + BORDA_PX) r.scrollTop -= 8;
      else if (s.y > area.bottom - BORDA_PX) r.scrollTop += 8;
    }
    const desloc = s.y - s.y0 + ((r?.scrollTop ?? 0) - s.rolagem0);
    const el = itens.current.get(s.id);
    if (el) el.style.transform = `translateY(${desloc}px) scale(1.02)`;
    const centro = s.centros[s.de] + desloc;
    let para = s.de;
    s.centros.forEach((c, i) => {
      if (i < s.de && centro < c) para--;
      if (i > s.de && centro > c) para++;
    });
    if (para !== s.para) {
      s.para = para;
      setArrasto((a) => a && { ...a, para });
    }
    s.quadro = requestAnimationFrame(acompanhar);
  }

  function terminar(valeu: boolean) {
    const s = g.current;
    clearTimeout(s.timer);
    cancelAnimationFrame(s.quadro);
    s.ponteiro = -1;
    if (!s.ativo) return;
    s.ativo = false;
    s.soltouAgora = true;
    setTimeout(() => { s.soltouAgora = false; }, 50);
    const el = itens.current.get(s.id);
    if (el) el.style.transform = "";
    setArrasto(null);
    if (valeu && s.para !== s.de) mover(s.de, s.para);
  }

  function mover(de: number, para: number) {
    const nova = [...ids];
    nova.splice(para, 0, ...nova.splice(de, 1));
    onReordenar(nova);
  }

  function aoTocar(e: PointerEvent, id: string) {
    const s = g.current;
    if (e.button !== 0 || s.ponteiro !== -1 || ids.length < 2) return;
    Object.assign(s, { id, x0: e.clientX, y0: e.clientY, y: e.clientY, ponteiro: e.pointerId });
    const naAlca = (e.target as Element).closest("[data-alca]");
    if (naAlca) comecar();
    else s.timer = window.setTimeout(comecar, ESPERA_MS);
  }

  function aoTeclar(e: KeyboardEvent, id: string) {
    const passo = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0;
    const de = ids.indexOf(id), para = de + passo;
    if (!passo || para < 0 || para >= ids.length) return;
    e.preventDefault();
    mover(de, para);
  }

  // Os ouvintes da janela usam sempre a versão mais recente de `terminar`.
  const terminarRef = useRef(terminar);
  useLayoutEffect(() => { terminarRef.current = terminar; });

  useEffect(() => {
    const s = g.current;
    const mexeu = (e: globalThis.PointerEvent) => {
      if (e.pointerId !== s.ponteiro) return;
      s.y = e.clientY;
      if (!s.ativo && Math.hypot(e.clientX - s.x0, e.clientY - s.y0) > TOLERANCIA_PX) terminarRef.current(false);
    };
    const soltou = (e: globalThis.PointerEvent) => { if (e.pointerId === s.ponteiro) terminarRef.current(true); };
    const cancelou = (e: globalThis.PointerEvent) => { if (e.pointerId === s.ponteiro) terminarRef.current(false); };
    const travarRolagem = (e: TouchEvent) => { if (s.ativo && e.cancelable) e.preventDefault(); };
    const el = caixa.current!;
    window.addEventListener("pointermove", mexeu);
    window.addEventListener("pointerup", soltou);
    window.addEventListener("pointercancel", cancelou);
    el.addEventListener("touchmove", travarRolagem, { passive: false });
    return () => {
      clearTimeout(s.timer);
      cancelAnimationFrame(s.quadro);
      s.ativo = false;
      s.ponteiro = -1;
      window.removeEventListener("pointermove", mexeu);
      window.removeEventListener("pointerup", soltou);
      window.removeEventListener("pointercancel", cancelou);
      el.removeEventListener("touchmove", travarRolagem);
    };
  }, []);

  function afastamento(i: number): string | undefined {
    if (!arrasto || i === arrasto.de) return undefined;
    if (i > arrasto.de && i <= arrasto.para) return `translateY(${-arrasto.altura}px)`;
    if (i < arrasto.de && i >= arrasto.para) return `translateY(${arrasto.altura}px)`;
    return undefined;
  }

  return (
    <div
      ref={caixa}
      className="space-y-1.5 sem-selecao"
      onContextMenu={(e) => e.preventDefault()}
      onClickCapture={(e) => { if (g.current.soltouAgora) { e.stopPropagation(); e.preventDefault(); } }}
    >
      {ids.map((id, i) => {
        const este = arrasto?.id === id;
        const alca = (
          <button
            type="button" data-alca aria-label={`Mover ${nomeDe(id)}. Use as setas para cima e para baixo.`}
            onKeyDown={(e) => aoTeclar(e, id)} style={{ touchAction: "none" }}
            className="flex items-center justify-center w-11 self-stretch text-stone-400 flex-shrink-0 cursor-grab"
          >
            <GripVertical size={20} />
          </button>
        );
        return (
          <div
            key={id} data-item={id}
            ref={(el) => { if (el) itens.current.set(id, el); else itens.current.delete(id); }}
            onPointerDown={(e) => aoTocar(e, id)}
            style={este ? undefined : { transform: afastamento(i), transition: arrasto ? "transform 0.15s" : undefined }}
            className={este ? "relative z-10 shadow-xl rounded-xl" : ""}
          >
            {children(id, alca, este)}
          </div>
        );
      })}
    </div>
  );
}
