import { useState } from "react";
import { Check } from "lucide-react";
import { Painel } from "../componentes/Painel";
import { dinheiro } from "../lib/formato";
import { emJogo, pontuacaoDeEntrada } from "../lib/jogo";
import type { Jogador, Partida, Transferencia } from "../tipos";

const principal = "w-full bg-red-600 disabled:bg-stone-300 disabled:text-stone-500 text-white font-extrabold py-3.5 rounded-2xl";
const campo = "w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2.5 outline-none focus:border-red-600";

export function PainelVez({ partida, atual, nomeDe, onEscolher, onFechar }: {
  partida: Partida; atual?: string; nomeDe: (id: string) => string; onEscolher: (id: string) => void; onFechar: () => void;
}) {
  return (
    <Painel titulo="Quem embaralha agora?" subtitulo="As próximas rodadas seguem a ordem da mesa a partir daqui" onFechar={onFechar}>
      <div className="py-2 base-segura">
        {emJogo(partida).map((p) => (
          <button key={p.playerId} onClick={() => onEscolher(p.playerId)} className="w-full flex items-center py-3.5 border-b border-stone-100 text-left">
            <span className={`flex-1 truncate text-[15px] font-bold ${p.playerId === atual ? "text-red-600" : "text-stone-900"}`}>{nomeDe(p.playerId)}</span>
            {p.playerId === atual && <Check size={18} className="text-red-600" />}
          </button>
        ))}
      </div>
    </Painel>
  );
}

export function PainelEntrada({ partida, jogadores, onConfirmar, onFechar }: {
  partida: Partida; jogadores: Jogador[]; onFechar: () => void;
  onConfirmar: (quem: { id: string } | { nome: string; pix: string }) => void;
}) {
  const disponiveis = jogadores.filter((j) => !partida.participants.some((p) => p.playerId === j.id));
  const [novo, setNovo] = useState(disponiveis.length === 0);
  const [id, setId] = useState("");
  const [nome, setNome] = useState("");
  const [pix, setPix] = useState("");
  const pronto = novo ? !!nome.trim() : !!id;
  const quem = novo ? nome.trim() : disponiveis.find((j) => j.id === id)?.name;

  return (
    <Painel titulo="Adicionar jogador" subtitulo="Entra no fim da ordem. Depois é só arrastar." onFechar={onFechar}
      rodape={<button disabled={!pronto} onClick={() => onConfirmar(novo ? { nome: nome.trim(), pix: pix.trim() } : { id })} className={principal}>Confirmar entrada</button>}>
      <div className="flex gap-2 my-3">
        {[false, true].map((v) => (
          <button key={String(v)} onClick={() => setNovo(v)} aria-pressed={novo === v}
            className={`flex-1 py-2.5 rounded-lg text-sm font-bold ${novo === v ? "bg-red-600 text-white" : "bg-stone-100 text-stone-600"}`}>{v ? "Novo jogador" : "Já cadastrado"}</button>
        ))}
      </div>
      {novo ? (
        <div className="space-y-2 py-2">
          <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome" aria-label="Nome" className={campo} />
          <input value={pix} onChange={(e) => setPix(e.target.value)} placeholder="Chave Pix (opcional)" aria-label="Chave Pix" className={campo} />
        </div>
      ) : disponiveis.length === 0 ? (
        <p className="text-center text-stone-500 text-sm py-7">Todos os jogadores cadastrados já estão na partida.</p>
      ) : (
        disponiveis.map((j) => (
          <button key={j.id} onClick={() => setId(j.id)} aria-pressed={id === j.id} className="w-full flex items-center py-3.5 border-b border-stone-100 text-left">
            <span className={`flex-1 truncate text-[15px] font-bold ${id === j.id ? "text-red-600" : "text-stone-900"}`}>{j.name}</span>
            {id === j.id && <Check size={18} className="text-red-600" />}
          </button>
        ))
      )}
      {pronto && (
        <p className="py-4 text-center text-sm text-stone-600">
          <strong className="text-stone-900">{quem}</strong> entra com <strong className="text-red-600">{pontuacaoDeEntrada(partida)} pontos</strong>, igual ao último colocado.
        </p>
      )}
    </Painel>
  );
}

export function PainelAcerto({ transferencias, nomeDe, pixDe, onConfirmar, onFechar }: {
  transferencias: Transferencia[]; nomeDe: (id: string) => string; pixDe: (id: string) => string; onConfirmar: () => void; onFechar: () => void;
}) {
  return (
    <Painel titulo="Confirmar acerto" onFechar={onFechar} rodape={<button onClick={onConfirmar} className={principal}>Confirmar acerto</button>}>
      <div className="py-3 space-y-2">
        {transferencias.length === 0 && <p className="text-sm text-stone-500 py-4">Nenhuma transferência necessária: os saldos se cancelam.</p>}
        {transferencias.map((t, i) => (
          <div key={i} className="bg-stone-50 rounded-xl p-3">
            <p className="text-sm text-stone-600">
              <span className="text-red-600 font-bold">{nomeDe(t.from)}</span> paga <span className="text-green-700 font-extrabold">{dinheiro(t.amount)}</span> para <span className="font-bold text-stone-900">{nomeDe(t.to)}</span>
            </p>
            {pixDe(t.to) && <p className="text-xs text-stone-500 mt-1 break-all select-text">Pix: {pixDe(t.to)}</p>}
          </div>
        ))}
        <p className="text-xs text-stone-500 pt-1">Ao confirmar, esses saldos serão marcados como acertados e o registro fica no histórico.</p>
      </div>
    </Painel>
  );
}

export function PainelDescartar({ onConfirmar, onFechar }: { onConfirmar: () => void; onFechar: () => void }) {
  return (
    <Painel titulo="Descartar esta partida?" subtitulo="Esta ação não pode ser desfeita" onFechar={onFechar}
      rodape={<>
        <button onClick={onConfirmar} className={principal}>Descartar e iniciar nova</button>
        <button onClick={onFechar} className="w-full bg-stone-100 text-stone-700 font-bold py-3.5 rounded-2xl">Voltar à partida</button>
      </>}>
      <p className="py-4 text-sm text-stone-600">Os pontos desta partida serão apagados e ela não entra no histórico nem no financeiro.</p>
    </Painel>
  );
}
