import { BookOpen, Check, ChevronRight, Clock, Play, Users, Wallet, type LucideIcon } from "lucide-react";
import logo from "../assets/1.svg";
import { Leque } from "../componentes/Naipe";
import { useProntoSemInternet } from "../lib/semInternet";

export function Inicio({ aAcertar, temPartida, onIniciar, onJogadores, onRegras, onFinanceiro, onHistorico }: {
  aAcertar: number; temPartida: boolean;
  onIniciar: () => void; onJogadores: () => void; onRegras: () => void; onFinanceiro: () => void; onHistorico: () => void;
}) {
  const semInternet = useProntoSemInternet();
  return (
    <div className="min-h-full flex flex-col px-4 topo-seguro base-segura">
      {/* O arquivo da logo tem bastante margem em volta: o recorte mostra só o desenho. */}
      <div className="h-[76px] mt-3 flex items-center justify-center overflow-hidden flex-shrink-0">
        <img src={logo} alt="Pontinho" className="w-[244px] h-[244px] max-w-none" />
      </div>
      {/* O leque encolhe em telas baixas, para o menu caber sem rolar. */}
      <Leque className="w-full flex-shrink-0 my-3 h-[clamp(96px,calc(100dvh_-_570px),236px)]" />

      <div className="mt-auto space-y-4">
        <button onClick={onIniciar} className="principal min-h-[80px] text-[25px]">
          <Play size={25} fill="currentColor" /> {temPartida ? "Continuar partida" : "Iniciar partida"}
        </button>
        <nav aria-label="Menu" className="vidro rounded-[30px] divide-y divide-feltro-tinta/20">
          <Opcao Icone={Users} texto="Jogadores" onClick={onJogadores} />
          <Opcao Icone={BookOpen} texto="Regras" onClick={onRegras} />
          <Opcao Icone={Wallet} texto="Financeiro" aviso={aAcertar > 0 ? `${aAcertar} a acertar` : undefined} onClick={onFinanceiro} />
          <Opcao Icone={Clock} texto="Histórico" onClick={onHistorico} />
        </nav>
        <p className="h-6 flex items-center justify-center gap-1.5 text-base font-semibold text-feltro-tinta">
          {semInternet && <><Check size={18} strokeWidth={3} /> Pronto para usar sem internet</>}
        </p>
      </div>
    </div>
  );
}

function Opcao({ Icone, texto, aviso, onClick }: { Icone: LucideIcon; texto: string; aviso?: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="w-full h-16 px-[18px] max-[350px]:px-3 flex items-center gap-4 max-[350px]:gap-2.5 text-left">
      <Icone size={27} className="flex-shrink-0" />
      <span className="flex-1 text-[22px] font-bold">{texto}</span>
      {aviso && <span className="bg-[#c40a12] text-white rounded-full px-3 py-1 text-base font-bold whitespace-nowrap">{aviso}</span>}
      <ChevronRight size={23} className={`flex-shrink-0 ${aviso ? "max-[350px]:hidden" : ""}`} />
    </button>
  );
}
