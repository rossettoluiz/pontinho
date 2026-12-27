import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Painel } from "../componentes/Painel";
import { iniciais } from "../lib/formato";
import type { Jogador } from "../tipos";

const campo = "w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2.5 outline-none focus:border-red-600";

export function Jogadores({ jogadores, emPartida, onCadastrar, onSalvar, onRemover }: {
  jogadores: Jogador[]; emPartida: string[];
  onCadastrar: (nome: string, pix: string) => void;
  onSalvar: (id: string, nome: string, pix: string) => void;
  onRemover: (id: string) => void;
}) {
  const [nome, setNome] = useState("");
  const [pix, setPix] = useState("");
  const [editando, setEditando] = useState<Jogador | null>(null);
  const [removendo, setRemovendo] = useState<Jogador | null>(null);
  const jogando = !!removendo && emPartida.includes(removendo.id);

  return (
    <div className="p-4 space-y-4">
      <form onSubmit={(e) => { e.preventDefault(); if (!nome.trim()) return; onCadastrar(nome.trim(), pix.trim()); setNome(""); setPix(""); }}
        className="bg-white rounded-xl p-3 space-y-2 shadow-sm">
        <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome do jogador" aria-label="Nome do jogador" className={campo} />
        <input value={pix} onChange={(e) => setPix(e.target.value)} placeholder="Chave Pix (opcional)" aria-label="Chave Pix" className={campo} />
        <button disabled={!nome.trim()} className="w-full bg-red-600 disabled:bg-stone-300 disabled:text-stone-500 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2">
          <Plus size={16} /> Cadastrar
        </button>
      </form>

      <div className="space-y-2">
        {jogadores.length === 0 && <p className="text-sm text-stone-500 text-center py-6">Nenhum jogador cadastrado.</p>}
        {jogadores.map((j) => (
          <div key={j.id} className="bg-white rounded-xl pl-3 pr-1 py-2 shadow-sm">
            {editando?.id === j.id ? (
              <form className="space-y-2 pr-2 py-1" onSubmit={(e) => {
                e.preventDefault();
                if (!editando.name.trim()) return;
                onSalvar(j.id, editando.name.trim(), editando.pix.trim());
                setEditando(null);
              }}>
                <input value={editando.name} onChange={(e) => setEditando({ ...editando, name: e.target.value })} aria-label="Nome" className={campo} />
                <input value={editando.pix} onChange={(e) => setEditando({ ...editando, pix: e.target.value })} placeholder="Chave Pix" aria-label="Chave Pix" className={campo} />
                <div className="flex gap-2">
                  <button disabled={!editando.name.trim()} className="flex-1 bg-red-600 disabled:bg-stone-300 text-white font-bold py-2.5 rounded-lg text-sm">Salvar</button>
                  <button type="button" onClick={() => setEditando(null)} className="flex-1 bg-stone-200 text-stone-700 font-bold py-2.5 rounded-lg text-sm">Cancelar</button>
                </div>
              </form>
            ) : (
              <div className="flex items-center">
                <div className="w-9 h-9 rounded-full bg-stone-200 flex items-center justify-center text-xs font-bold text-stone-600 flex-shrink-0">{iniciais(j.name)}</div>
                <div className="flex-1 min-w-0 px-3">
                  <p className="text-sm font-bold truncate">{j.name}</p>
                  {j.pix && <p className="text-xs text-stone-500 truncate">Pix: {j.pix}</p>}
                </div>
                <button onClick={() => setEditando({ ...j, pix: j.pix ?? "" })} aria-label={`Editar ${j.name}`} className="w-11 h-11 flex items-center justify-center text-stone-500"><Pencil size={17} /></button>
                <button onClick={() => setRemovendo(j)} aria-label={`Remover ${j.name}`} className="w-11 h-11 flex items-center justify-center text-red-600"><Trash2 size={17} /></button>
              </div>
            )}
          </div>
        ))}
      </div>

      {removendo && (
        <Painel titulo={jogando ? `${removendo.name} está jogando` : `Remover ${removendo.name}?`} onFechar={() => setRemovendo(null)}
          rodape={<>
            {!jogando && <button onClick={() => { onRemover(removendo.id); setRemovendo(null); }} className="w-full bg-red-600 text-white font-extrabold py-3.5 rounded-2xl">Remover</button>}
            <button onClick={() => setRemovendo(null)} className="w-full bg-stone-100 text-stone-700 font-bold py-3.5 rounded-2xl">Voltar</button>
          </>}>
          <p className="py-4 text-sm text-stone-600">{jogando ? "Termine a partida em andamento antes de remover." : "O nome continua no histórico e no financeiro."}</p>
        </Painel>
      )}
    </div>
  );
}
