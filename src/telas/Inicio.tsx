import { BookOpen, Check, ChevronRight, Clock, Play, Users, Wallet, type LucideIcon } from "lucide-react";
import logo from "../assets/2.svg";
import { useProntoSemInternet } from "../lib/semInternet";

export function Inicio({ jogadores, partidas, aAcertar, temPartida, onIniciar, onJogadores, onRegras, onFinanceiro, onHistorico }: {
  jogadores: number; partidas: number; aAcertar: number; temPartida: boolean;
  onIniciar: () => void; onJogadores: () => void; onRegras: () => void; onFinanceiro: () => void; onHistorico: () => void;
}) {
  const semInternet = useProntoSemInternet();
  return (
    <div>
      <div className="relative bg-stone-900 px-6 pt-10 pb-8 rounded-b-[32px] overflow-hidden">
        <div className="absolute -right-4 -top-6 text-[140px] leading-none text-white/[0.05] select-none pointer-events-none rotate-12">♠</div>
        <div className="absolute -left-6 bottom-0 text-[110px] leading-none text-white/[0.04] select-none pointer-events-none -rotate-12">♦</div>
        <div className="relative flex items-center justify-center -my-6 overflow-hidden">
          <img src={logo} alt="Pontinho" className="h-40 w-auto" />
        </div>
        <p className="relative text-sm text-white/60 mb-6">Acompanhamento dos pontos e pagamento das apostas.</p>
        <div className="relative flex gap-2.5">
          <Numero valor={jogadores} rotulo="jogadores" />
          <Numero valor={partidas} rotulo="partidas" />
          <Numero valor={aAcertar} rotulo="a acertar" destaque={aAcertar > 0} />
        </div>
      </div>

      <div className="px-5 pt-5 space-y-3">
        <button onClick={onIniciar} className="w-full bg-red-600 text-white rounded-2xl px-5 py-4 flex items-center gap-3.5 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center flex-shrink-0"><Play size={20} /></div>
          <span className="font-extrabold text-[16px] flex-1 text-left">{temPartida ? "Continuar partida" : "Iniciar partida"}</span>
          <ChevronRight size={20} className="opacity-70" />
        </button>
        <Opcao Icone={Users} texto="Registrar Jogadores" onClick={onJogadores} />
        <Opcao Icone={BookOpen} texto="Regras" onClick={onRegras} />

        <div className="flex items-center gap-3 pt-3 pb-1">
          <div className="flex-1 h-px bg-stone-200" />
          <span className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider">Mais opções</span>
          <div className="flex-1 h-px bg-stone-200" />
        </div>
        <div className="flex gap-2.5">
          <Atalho Icone={Wallet} texto="Financeiro" onClick={onFinanceiro} />
          <Atalho Icone={Clock} texto="Histórico" onClick={onHistorico} />
        </div>
        <p className="h-10 flex items-center justify-center gap-1.5 text-xs font-semibold text-stone-500">
          {semInternet && <><Check size={14} className="text-green-700" /> Pronto para usar sem internet</>}
        </p>
      </div>
    </div>
  );
}

function Numero({ valor, rotulo, destaque }: { valor: number; rotulo: string; destaque?: boolean }) {
  return (
    <div className="flex-1 bg-white/10 rounded-xl px-3 py-2.5">
      <p className={`text-xl font-extrabold tabular-nums ${destaque ? "text-amber-400" : "text-white"}`}>{valor}</p>
      <p className="text-[11px] text-white/60 font-medium">{rotulo}</p>
    </div>
  );
}

function Opcao({ Icone, texto, onClick }: { Icone: LucideIcon; texto: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="w-full bg-white text-stone-900 rounded-2xl px-5 py-4 flex items-center gap-3.5 shadow-sm border border-stone-200">
      <div className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center flex-shrink-0"><Icone size={20} className="text-stone-700" /></div>
      <span className="font-extrabold text-[16px] flex-1 text-left">{texto}</span>
      <ChevronRight size={20} className="text-stone-300" />
    </button>
  );
}

function Atalho({ Icone, texto, onClick }: { Icone: LucideIcon; texto: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex-1 bg-white border border-stone-200 rounded-xl px-3 py-3 flex flex-col items-center gap-1 shadow-sm">
      <Icone size={18} className="text-stone-600" />
      <span className="text-xs font-bold text-stone-600">{texto}</span>
    </button>
  );
}
