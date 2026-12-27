import { useState } from "react";
import { AlertCircle, Check, Search, Shuffle, UserPlus, X } from "lucide-react";
import { ListaArrastavel } from "../componentes/ListaArrastavel";
import { lerValor } from "../lib/formato";
import type { Jogador } from "../tipos";

export type Preparo = { ids: string[]; apostada: boolean; valor: string };
type MudarPreparo = (mudar: (p: Preparo) => Preparo) => void;

const MINIMO = 2;
const alternarId = (setPreparo: MudarPreparo, id: string) =>
  setPreparo((p) => ({ ...p, ids: p.ids.includes(id) ? p.ids.filter((x) => x !== id) : [...p.ids, id] }));
const idsValidos = (preparo: Preparo, jogadores: Jogador[]) => preparo.ids.filter((id) => jogadores.some((p) => p.id === id));

/** Passo 1: quem vai jogar. */
export function EscolherJogadores({ jogadores, preparo, setPreparo, onContinuar, onNovoJogador }: {
  jogadores: Jogador[]; preparo: Preparo; setPreparo: MudarPreparo; onContinuar: () => void; onNovoJogador: () => void;
}) {
  const [busca, setBusca] = useState("");
  const ids = idsValidos(preparo, jogadores);
  const filtrados = jogadores.filter((p) => p.name.toLowerCase().includes(busca.trim().toLowerCase()));

  return (
    <div className="min-h-full flex flex-col">
      <div className="flex-1 px-4 pt-3 pb-4 space-y-3.5">
        {jogadores.length > 0 && (
          <div className="vidro relative rounded-full">
            <Search size={24} className="absolute left-[18px] top-1/2 -translate-y-1/2" />
            <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar jogador" aria-label="Buscar jogador"
              className="w-full h-14 rounded-full bg-transparent pl-[54px] pr-5" />
          </div>
        )}
        {jogadores.length === 0 ? (
          <p className="text-xl text-center py-6">Nenhum jogador cadastrado ainda. Toque em "Cadastrar novo jogador".</p>
        ) : filtrados.length === 0 ? (
          <p className="text-xl text-center py-6">Nenhum jogador encontrado para "{busca}".</p>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            {filtrados.map((p) => {
              const marcado = ids.includes(p.id);
              return (
                <button key={p.id} onClick={() => alternarId(setPreparo, p.id)} aria-pressed={marcado}
                  className="carta flex items-center gap-2.5 rounded-[18px] min-h-16 px-3 min-w-0 text-left">
                  <span className={`w-[30px] h-[30px] rounded-full border-2 flex items-center justify-center flex-shrink-0 ${marcado ? "bg-marca border-marca text-white" : "border-[#7b8088]"}`}>
                    {marcado && <Check size={18} strokeWidth={3.5} />}
                  </span>
                  <span className="text-xl leading-tight font-bold min-w-0 break-words">{p.name}</span>
                </button>
              );
            })}
          </div>
        )}
        <button onClick={onNovoJogador} className="vidro secundario"><UserPlus size={25} /> Cadastrar novo jogador</button>
      </div>

      <div className="sticky bottom-0 rodape-feltro px-4 pt-6 base-segura">
        <button onClick={onContinuar} disabled={ids.length < MINIMO} className="principal">
          {ids.length < MINIMO ? "Escolha pelo menos 2" : `Continuar com ${ids.length}`}
        </button>
      </div>
    </div>
  );
}

/** Passo 2: ordem na mesa e aposta. */
export function OrdemEAposta({ jogadores, ultimoValor, preparo, setPreparo, onComecar }: {
  jogadores: Jogador[]; ultimoValor: number; preparo: Preparo; setPreparo: MudarPreparo;
  onComecar: (ids: string[], aposta: { apostada: boolean; valor: number }) => void;
}) {
  const [erro, setErro] = useState("");
  const [tremer, setTremer] = useState(false);
  const nomeDe = (id: string) => jogadores.find((p) => p.id === id)?.name ?? "";
  const ids = idsValidos(preparo, jogadores);

  function comecar() {
    const valor = preparo.valor.trim() === "" ? ultimoValor : lerValor(preparo.valor);
    if (ids.length < MINIMO) setErro("Escolha pelo menos 2 jogadores.");
    else if (preparo.apostada && valor === null) setErro("Informe um valor maior que zero ou desligue a aposta.");
    else return onComecar(ids, { apostada: preparo.apostada, valor: valor ?? 0 });
    setTremer(true);
  }

  return (
    <div className="min-h-full flex flex-col">
      <div className="flex-1 px-4 pt-2 pb-4 space-y-3.5">
        <p className="text-lg leading-snug">Segure um nome e arraste. O primeiro da lista começa embaralhando.</p>
        <ListaArrastavel ids={ids} nomeDe={nomeDe} onReordenar={(nova) => setPreparo((p) => ({ ...p, ids: nova }))}>
          {(id, alca) => {
            const i = ids.indexOf(id);
            return (
              <div className="carta flex items-center rounded-2xl min-h-[54px]">
                {alca}
                <span className="w-7 text-xl font-bold text-apoio tabular-nums">{i + 1}</span>
                <span className="flex-1 min-w-0 text-[21px] font-bold truncate">{nomeDe(id)}</span>
                {i === 0 && <span className="flex items-center gap-1.5 text-[17px] font-semibold"><Shuffle size={19} aria-label="embaralha" /> <span aria-hidden="true" className="max-[379px]:hidden">embaralha</span></span>}
                <button onClick={() => { setErro(""); alternarId(setPreparo, id); }} aria-label={`Tirar ${nomeDe(id)}`} className="w-12 self-stretch flex items-center justify-center text-apoio flex-shrink-0"><X size={21} /></button>
              </div>
            );
          }}
        </ListaArrastavel>

        <section className="carta rounded-[22px] px-4">
          <button role="switch" aria-checked={preparo.apostada} onClick={() => { setErro(""); setPreparo((p) => ({ ...p, apostada: !p.apostada })); }}
            className="w-full flex items-center gap-3 py-3.5 text-left">
            <span className="flex-1">
              <span className="block text-[21px] leading-tight font-bold">Partida com aposta</span>
              <span className="block text-[17px] text-apoio">{preparo.apostada ? "O vencedor leva o bolo" : "Só pelos pontos, sem financeiro"}</span>
            </span>
            <span className={`w-[68px] h-10 rounded-full p-[3px] flex-shrink-0 transition-colors ${preparo.apostada ? "bg-marca" : "bg-[#7b8088]"}`}>
              <span className={`block w-[34px] h-[34px] rounded-full bg-white transition-transform ${preparo.apostada ? "translate-x-7" : ""}`} />
            </span>
          </button>
          {preparo.apostada && (
            <label className="flex items-center gap-2.5 pb-3.5 text-[19px]">
              <span className="flex-1">Valor por pessoa</span>
              <span>R$</span>
              <input inputMode="decimal" value={preparo.valor} placeholder={String(ultimoValor).replace(".", ",")}
                onChange={(e) => { setErro(""); setPreparo((p) => ({ ...p, valor: e.target.value.replace(/[^\d.,]/g, "") })); }}
                className="campo !w-24 text-center text-2xl !font-extrabold" />
            </label>
          )}
        </section>
      </div>

      <div className="sticky bottom-0 rodape-feltro px-4 pt-6 base-segura">
        {erro && (
          <p role="alert" className="carta flex items-center gap-2.5 text-alerta text-lg leading-snug font-semibold rounded-2xl px-4 py-3 mb-2.5">
            <AlertCircle size={22} className="flex-shrink-0" /> {erro}
          </p>
        )}
        <button onClick={comecar} onAnimationEnd={() => setTremer(false)} className={`principal ${tremer ? "tremer" : ""}`}>Começar partida</button>
      </div>
    </div>
  );
}
