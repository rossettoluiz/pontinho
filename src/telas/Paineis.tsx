import { useEffect, useState } from "react";
import { Check, Copy, Pencil, Trash2, UserPlus, type LucideIcon } from "lucide-react";
import { Abas, Painel } from "../componentes/Painel";
import { copiar } from "../lib/copiar";
import { dinheiro } from "../lib/formato";
import { emJogo, pontuacaoDeEntrada } from "../lib/jogo";
import { resumoDoAcerto } from "../lib/resumoAcerto";
import type { Jogador, Partida, Transferencia } from "../tipos";

/** O que abre no botão "..." da partida. */
export function PainelMais({ rodadasFeitas, onCorrigir, onAdicionar, onDescartar, onFechar }: {
  rodadasFeitas: number; onCorrigir: () => void; onAdicionar: () => void; onDescartar: () => void; onFechar: () => void;
}) {
  const opcao = (Icone: LucideIcon, texto: string, onClick: () => void, cor = "") => (
    <button onClick={onClick} className={`w-full min-h-16 px-1 flex items-center gap-4 text-left text-[22px] font-bold ${cor}`}><Icone size={27} className="flex-shrink-0" /> {texto}</button>
  );
  return (
    <Painel titulo="Mais opções" onFechar={onFechar}>
      <div className="divide-y divide-linha">
        {rodadasFeitas > 0 && opcao(Pencil, `Corrigir rodada ${rodadasFeitas}`, onCorrigir)}
        {opcao(UserPlus, "Adicionar jogador", onAdicionar)}
        {opcao(Trash2, "Descartar partida", onDescartar, "text-alerta")}
      </div>
    </Painel>
  );
}

function Escolha({ texto, marcado, onClick }: { texto: string; marcado: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} aria-pressed={marcado} className="w-full min-h-[60px] px-1 flex items-center gap-3 text-left text-[22px]">
      <span className={`flex-1 truncate ${marcado ? "font-extrabold" : "font-semibold"}`}>{texto}</span>
      {marcado && <Check size={28} strokeWidth={3} className="text-marca flex-shrink-0" />}
    </button>
  );
}

export function PainelVez({ partida, atual, nomeDe, onEscolher, onFechar }: {
  partida: Partida; atual?: string; nomeDe: (id: string) => string; onEscolher: (id: string) => void; onFechar: () => void;
}) {
  return (
    <Painel titulo="Quem embaralha agora?" subtitulo="As próximas rodadas seguem a ordem da mesa a partir daqui." onFechar={onFechar}>
      <div className="divide-y divide-linha">
        {emJogo(partida).map((p) => <Escolha key={p.playerId} texto={nomeDe(p.playerId)} marcado={p.playerId === atual} onClick={() => onEscolher(p.playerId)} />)}
      </div>
    </Painel>
  );
}

export function PainelEntrada({ partida, jogadores, onConfirmar, onFechar }: {
  partida: Partida; jogadores: Jogador[]; onFechar: () => void;
  onConfirmar: (quem: { id: string } | { nome: string; pix: string }) => void;
}) {
  const disponiveis = jogadores.filter((j) => !partida.participants.some((p) => p.playerId === j.id));
  const [aba, setAba] = useState<"cadastrado" | "novo">(disponiveis.length === 0 ? "novo" : "cadastrado");
  const [id, setId] = useState("");
  const [nome, setNome] = useState("");
  const [pix, setPix] = useState("");
  const novo = aba === "novo";
  const pronto = novo ? !!nome.trim() : !!id;
  const pontos = pontuacaoDeEntrada(partida);

  return (
    <Painel titulo="Adicionar jogador" onFechar={onFechar}
      subtitulo={`Entra com ${pontos} ${pontos === 1 ? "ponto" : "pontos"}, igual ao pior colocado, no fim da ordem da mesa.`}
      rodape={<button disabled={!pronto} onClick={() => onConfirmar(novo ? { nome: nome.trim(), pix: pix.trim() } : { id })} className="principal">Confirmar entrada</button>}>
      <Abas className="suave my-2" opcoes={[{ valor: "cadastrado", texto: "Já cadastrado" }, { valor: "novo", texto: "Novo jogador" }]} atual={aba} onMudar={setAba} />
      {novo ? (
        <div className="space-y-3 py-1 text-[17px] font-semibold">
          <label className="block space-y-1"><span>Nome</span><input value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="off" className="campo" /></label>
          <label className="block space-y-1"><span>Chave Pix (opcional)</span><input value={pix} onChange={(e) => setPix(e.target.value)} autoComplete="off" autoCapitalize="none" className="campo" /></label>
        </div>
      ) : disponiveis.length === 0 ? (
        <p className="text-center text-lg py-6">Todos os jogadores cadastrados já estão na partida.</p>
      ) : (
        <div className="divide-y divide-linha">
          {disponiveis.map((j) => <Escolha key={j.id} texto={j.name} marcado={id === j.id} onClick={() => setId(j.id)} />)}
        </div>
      )}
    </Painel>
  );
}

export function PainelAcerto({ transferencias, nomeDe, pixDe, onConfirmar, onFechar }: {
  transferencias: Transferencia[]; nomeDe: (id: string) => string; pixDe: (id: string) => string; onConfirmar: () => void; onFechar: () => void;
}) {
  const [copia, setCopia] = useState<"" | "sim" | "falhou">("");
  const texto = resumoDoAcerto(transferencias, nomeDe, pixDe);
  const quemRecebe = [...new Set(transferencias.map((t) => t.to))];

  useEffect(() => {
    if (copia !== "sim") return;
    const t = setTimeout(() => setCopia(""), 4000);
    return () => clearTimeout(t);
  }, [copia]);

  return (
    <Painel titulo="Confirmar acerto" onFechar={onFechar}
      subtitulo={transferencias.length ? "Copie o resumo e envie no WhatsApp antes de confirmar." : undefined}
      rodape={<>
        {transferencias.length > 0 && (
          <button onClick={async () => setCopia((await copiar(texto)) ? "sim" : "falhou")}
            className={`secundario border-2 border-tinta ${copia === "sim" ? "bg-tinta text-white" : "bg-white"}`}>
            {copia === "sim" ? <><Check size={24} strokeWidth={3} /> Resumo copiado!</> : <><Copy size={23} /> Copiar resumo</>}
          </button>
        )}
        <button onClick={onConfirmar} className="principal">Confirmar acerto</button>
        <span role="status" className="sr-only">{copia === "sim" ? "Resumo copiado" : ""}</span>
      </>}>
      {transferencias.length === 0 && <p className="text-lg py-3">Nenhuma transferência necessária: os saldos se cancelam.</p>}
      {copia === "falhou" && (
        <label className="block text-[17px] font-semibold text-alerta py-2 space-y-1.5">
          <span>Não consegui copiar sozinho. Segure o texto abaixo e copie:</span>
          <textarea readOnly value={texto} rows={6} onFocus={(e) => e.target.select()} className="campo !h-auto py-2.5 text-lg" />
        </label>
      )}
      {quemRecebe.map((id) => (
        <section key={id} className="pt-2 pb-1">
          <p className="text-xl font-extrabold break-words">Para {nomeDe(id)}</p>
          <p className="text-[17px] text-apoio break-all select-text">{pixDe(id) ? `Pix: ${pixDe(id)}` : "Sem chave Pix cadastrada"}</p>
          <div className="divide-y divide-linha">
            {transferencias.filter((t) => t.to === id).map((t) => (
              <p key={t.from} className="flex items-center justify-between gap-3 min-h-12 text-xl">
                <span className="min-w-0 truncate"><strong className="font-bold">{nomeDe(t.from)}</strong> paga</span>
                <strong className="font-bold tabular-nums whitespace-nowrap">{dinheiro(t.amount)}</strong>
              </p>
            ))}
          </div>
        </section>
      ))}
      <p className="text-[17px] leading-snug text-apoio pt-2">Ao confirmar, os saldos ficam como acertados e o registro vai para o histórico.</p>
    </Painel>
  );
}

export function PainelDescartar({ onConfirmar, onFechar }: { onConfirmar: () => void; onFechar: () => void }) {
  return (
    <Painel titulo="Descartar esta partida?" onFechar={onFechar}
      subtitulo="Os pontos serão apagados. A partida não entra no histórico nem no financeiro, e não dá para desfazer."
      rodape={<>
        <button onClick={onConfirmar} className="principal">Descartar e iniciar nova</button>
        <button onClick={onFechar} className="suave secundario">Voltar à partida</button>
      </>} />
  );
}
