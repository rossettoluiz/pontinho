import { useState } from "react";
import { AlertCircle, Check, Plus, Search, X } from "lucide-react";
import { ListaArrastavel } from "../componentes/ListaArrastavel";
import { iniciais, lerValor } from "../lib/formato";
import type { Jogador } from "../tipos";

export type Preparo = { ids: string[]; apostada: boolean; valor: string };

export function NovaPartida({ jogadores, ultimoValor, preparo, setPreparo, onComecar, onNovoJogador }: {
  jogadores: Jogador[]; ultimoValor: number;
  preparo: Preparo; setPreparo: (mudar: (p: Preparo) => Preparo) => void;
  onComecar: (ids: string[], aposta: { apostada: boolean; valor: number }) => void;
  onNovoJogador: () => void;
}) {
  const [busca, setBusca] = useState("");
  const [erro, setErro] = useState("");
  const [tremer, setTremer] = useState(false);

  const nomeDe = (id: string) => jogadores.find((p) => p.id === id)?.name ?? "";
  const ids = preparo.ids.filter((id) => jogadores.some((p) => p.id === id));
  const filtrados = jogadores.filter((p) => p.name.toLowerCase().includes(busca.trim().toLowerCase()));

  function alternar(id: string) {
    setErro("");
    setPreparo((p) => ({ ...p, ids: p.ids.includes(id) ? p.ids.filter((x) => x !== id) : [...p.ids, id] }));
  }

  function comecar() {
    const valor = preparo.valor.trim() === "" ? ultimoValor : lerValor(preparo.valor);
    if (ids.length < 2) setErro("Selecione pelo menos 2 jogadores.");
    else if (preparo.apostada && valor === null) setErro("Informe um valor maior que zero ou desligue a aposta.");
    else return onComecar(ids, { apostada: preparo.apostada, valor: valor ?? 0 });
    setTremer(true);
  }

  return (
    <div className="min-h-full flex flex-col">
      <div className="flex-1 p-4 space-y-6">
        <section className="space-y-3">
          <Titulo texto="Quem vai jogar" direita={`${ids.length} selecionado${ids.length === 1 ? "" : "s"}`} />
          <div className="relative">
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
            <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar jogador..." aria-label="Buscar jogador"
              className="w-full bg-white border border-stone-200 rounded-xl pl-10 pr-3 py-3 outline-none focus:border-red-600" />
          </div>
          {jogadores.length === 0 ? (
            <p className="text-sm text-stone-500 text-center py-4">Nenhum jogador cadastrado ainda. Toque em "Adicionar novo jogador".</p>
          ) : filtrados.length === 0 ? (
            <p className="text-sm text-stone-500 text-center py-4">Nenhum jogador encontrado para "{busca}".</p>
          ) : (
            <div className="grid grid-cols-2 gap-1.5">
              {filtrados.map((p) => {
                const marcado = ids.includes(p.id);
                return (
                  <button key={p.id} onClick={() => alternar(p.id)} aria-pressed={marcado}
                    className={`flex items-center gap-2 rounded-xl p-2 border min-w-0 ${marcado ? "bg-red-50 border-red-300" : "bg-white border-stone-200"}`}>
                    <span className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${marcado ? "bg-red-600 text-white" : "bg-stone-200 text-stone-600"}`}>
                      {marcado ? <Check size={17} strokeWidth={3} /> : iniciais(p.name)}
                    </span>
                    <span className="text-sm font-bold text-stone-900 text-left truncate">{p.name}</span>
                  </button>
                );
              })}
            </div>
          )}
          <button onClick={onNovoJogador} className="w-full border-2 border-dashed border-stone-300 rounded-xl py-3 flex items-center justify-center gap-2 text-red-600 font-bold text-sm bg-white/50">
            <Plus size={16} /> Adicionar novo jogador
          </button>
        </section>

        {ids.length >= 2 && (
          <section className="space-y-3">
            <div>
              <Titulo texto="Ordem na mesa" />
              <p className="text-[13px] text-stone-500 mt-0.5">Segure um nome e arraste. O primeiro da lista começa embaralhando.</p>
            </div>
            <ListaArrastavel ids={ids} nomeDe={nomeDe} onReordenar={(nova) => setPreparo((p) => ({ ...p, ids: nova }))}>
              {(id, alca, arrastando) => (
                <div className={`flex items-center bg-white rounded-xl border h-12 ${arrastando ? "border-red-400" : "border-stone-200"}`}>
                  {alca}
                  <span className="w-6 text-sm font-extrabold text-stone-400 tabular-nums">{ids.indexOf(id) + 1}</span>
                  <span className="flex-1 text-sm font-bold text-stone-900 truncate">{nomeDe(id)}</span>
                  <button onClick={() => alternar(id)} aria-label={`Tirar ${nomeDe(id)}`} className="w-11 h-full flex items-center justify-center text-stone-400"><X size={17} /></button>
                </div>
              )}
            </ListaArrastavel>
          </section>
        )}

        <section className="bg-white rounded-xl border border-stone-200 px-4">
          <button role="switch" aria-checked={preparo.apostada} onClick={() => { setErro(""); setPreparo((p) => ({ ...p, apostada: !p.apostada })); }}
            className="w-full flex items-center gap-3 py-3.5 text-left">
            <span className="flex-1">
              <span className="block text-sm font-extrabold text-stone-900">Partida com aposta</span>
              <span className="block text-[13px] text-stone-500">{preparo.apostada ? "O vencedor leva o bolo." : "Só pelos pontos. Nada vai para o financeiro."}</span>
            </span>
            <span className={`w-12 h-7 rounded-full p-0.5 flex-shrink-0 transition-colors ${preparo.apostada ? "bg-red-600" : "bg-stone-300"}`}>
              <span className={`block w-6 h-6 rounded-full bg-white shadow transition-transform ${preparo.apostada ? "translate-x-5" : ""}`} />
            </span>
          </button>
          {preparo.apostada && (
            <label className="flex items-center gap-3 border-t border-stone-100 py-3">
              <span className="flex-1 text-sm text-stone-600">Valor por pessoa</span>
              <span className="text-sm font-bold text-stone-500">R$</span>
              <input inputMode="decimal" value={preparo.valor} placeholder={String(ultimoValor).replace(".", ",")}
                onChange={(e) => { setErro(""); setPreparo((p) => ({ ...p, valor: e.target.value.replace(/[^\d.,]/g, "") })); }}
                className="w-24 bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-right font-bold outline-none focus:border-red-600" />
            </label>
          )}
        </section>
      </div>

      <div className="sticky bottom-0 bg-stone-100 border-t border-stone-200 px-4 pt-3 base-segura">
        {erro && (
          <p role="alert" className="flex items-center gap-2 bg-red-50 text-red-700 text-sm font-semibold rounded-lg px-3 py-2.5 mb-2">
            <AlertCircle size={16} className="flex-shrink-0" /> {erro}
          </p>
        )}
        <button onClick={comecar} onAnimationEnd={() => setTremer(false)}
          className={`w-full bg-red-600 text-white font-extrabold py-3.5 rounded-2xl ${tremer ? "tremer" : ""}`}>
          Começar partida
        </button>
      </div>
    </div>
  );
}

function Titulo({ texto, direita }: { texto: string; direita?: string }) {
  return (
    <div className="flex items-baseline justify-between">
      <h2 className="text-base font-extrabold text-stone-900">{texto}</h2>
      {direita && <span className="text-xs font-semibold text-stone-500">{direita}</span>}
    </div>
  );
}
