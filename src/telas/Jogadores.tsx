import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Painel } from "../componentes/Painel";
import type { Jogador } from "../tipos";

const rotulo = "block text-[17px] font-semibold space-y-1";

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
    <div className="px-4 pt-3 base-segura space-y-3.5">
      <form onSubmit={(e) => { e.preventDefault(); if (!nome.trim()) return; onCadastrar(nome.trim(), pix.trim()); setNome(""); setPix(""); }}
        className="vidro rounded-[26px] p-4 space-y-3">
        <label className={rotulo}><span>Nome</span><input value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="off" className="campo" /></label>
        <label className={rotulo}><span>Chave Pix (opcional)</span><input value={pix} onChange={(e) => setPix(e.target.value)} autoComplete="off" autoCapitalize="none" className="campo" /></label>
        <button disabled={!nome.trim()} className="principal !min-h-14">Cadastrar</button>
      </form>

      <div className="space-y-2">
        {jogadores.length === 0 && <p className="text-xl text-center py-6">Nenhum jogador cadastrado.</p>}
        {jogadores.map((j) => (
          <div key={j.id} className="carta rounded-2xl">
            {editando?.id === j.id ? (
              <form className="space-y-3 p-4" onSubmit={(e) => {
                e.preventDefault();
                if (!editando.name.trim()) return;
                onSalvar(j.id, editando.name.trim(), editando.pix.trim());
                setEditando(null);
              }}>
                <label className={rotulo}><span>Nome</span><input value={editando.name} onChange={(e) => setEditando({ ...editando, name: e.target.value })} autoComplete="off" className="campo" /></label>
                <label className={rotulo}><span>Chave Pix</span><input value={editando.pix} onChange={(e) => setEditando({ ...editando, pix: e.target.value })} autoComplete="off" autoCapitalize="none" className="campo" /></label>
                <div className="flex gap-2.5">
                  <button disabled={!editando.name.trim()} className="principal !min-h-14 !text-xl">Salvar</button>
                  <button type="button" onClick={() => setEditando(null)} className="suave secundario !min-h-14">Cancelar</button>
                </div>
              </form>
            ) : (
              <div className="flex items-center pl-4 pr-1 min-h-16 py-1">
                <div className="flex-1 min-w-0">
                  <p className="text-[21px] leading-tight font-bold truncate">{j.name}</p>
                  <p className="text-[17px] text-apoio truncate">{j.pix ? `Pix: ${j.pix}` : "Sem chave Pix"}</p>
                </div>
                <button onClick={() => setEditando({ ...j, pix: j.pix ?? "" })} aria-label={`Editar ${j.name}`} className="w-12 h-12 flex items-center justify-center flex-shrink-0"><Pencil size={23} /></button>
                <button onClick={() => setRemovendo(j)} aria-label={`Remover ${j.name}`} className="w-12 h-12 flex items-center justify-center text-alerta flex-shrink-0"><Trash2 size={23} /></button>
              </div>
            )}
          </div>
        ))}
      </div>

      {removendo && (
        <Painel titulo={jogando ? `${removendo.name} está jogando` : `Remover ${removendo.name}?`} onFechar={() => setRemovendo(null)}
          subtitulo={jogando ? "Termine a partida em andamento antes de remover." : "O nome continua no histórico e no financeiro."}
          rodape={<>
            {!jogando && <button onClick={() => { onRemover(removendo.id); setRemovendo(null); }} className="principal">Remover</button>}
            <button onClick={() => setRemovendo(null)} className="suave secundario">Voltar</button>
          </>} />
      )}
    </div>
  );
}
