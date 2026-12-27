import { useState } from "react";
import { ChevronDown, ChevronRight, ChevronUp, HelpCircle } from "lucide-react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import mesaImg from "../assets/monte-reduzido.jpg";
import coringaImg from "../assets/coringa-reduzido.jpg";
import trincaImg from "../assets/trinca-reduzida.jpg";
import { FAQ, REGRAS } from "../conteudo/textos";

const imagens: Record<string, string> = { "mesa-montada": mesaImg, Coringa: coringaImg, Trinca: trincaImg };

const componentes: Components = {
  h1: ({ children }) => <h1 className="text-lg font-extrabold text-stone-900 mt-4 mb-2">{children}</h1>,
  h2: ({ children }) => <h2 className="text-base font-extrabold text-stone-900 mt-4 mb-2">{children}</h2>,
  h3: ({ children }) => <h3 className="text-sm font-bold text-stone-900 mt-3 mb-1">{children}</h3>,
  p: ({ children }) => <p className="text-sm text-stone-600 leading-relaxed mb-2">{children}</p>,
  strong: ({ children }) => <strong className="font-bold text-stone-900">{children}</strong>,
  ul: ({ children }) => <ul className="list-disc pl-5 text-sm text-stone-600 space-y-1 mb-2">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal pl-5 text-sm text-stone-600 space-y-1 mb-2">{children}</ol>,
  blockquote: ({ children }) => <blockquote className="border-l-4 border-stone-200 pl-3 italic text-stone-500 text-xs my-3">{children}</blockquote>,
  hr: () => <hr className="border-stone-200 my-4" />,
  table: ({ children }) => <table className="w-full text-xs border-collapse mb-3">{children}</table>,
  th: ({ children }) => <th className="border-b border-stone-200 text-left font-bold text-stone-700 py-1.5 px-2">{children}</th>,
  td: ({ children }) => <td className="border-b border-stone-100 text-stone-600 py-1.5 px-2">{children}</td>,
  img: ({ src, alt }) => <img src={imagens[String(src)] ?? src} alt={alt} loading="lazy" className="w-full rounded-lg my-2" />,
};

const Texto = ({ children }: { children: string }) => (
  <ReactMarkdown remarkPlugins={[remarkGfm]} components={componentes}>{children}</ReactMarkdown>
);

export function Regras({ onFaq }: { onFaq: () => void }) {
  return (
    <div className="p-4 space-y-3">
      <button onClick={onFaq} className="w-full bg-white text-stone-900 rounded-2xl px-5 py-4 flex items-center gap-3.5 shadow-sm border border-stone-200">
        <span className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center flex-shrink-0"><HelpCircle size={20} className="text-stone-700" /></span>
        <span className="font-extrabold text-[16px] flex-1 text-left">Perguntas Frequentes</span>
        <ChevronRight size={20} className="text-stone-300" />
      </button>
      <div className="bg-white rounded-xl p-4 shadow-sm"><Texto>{REGRAS}</Texto></div>
    </div>
  );
}

type Secao = { titulo: string; itens: { pergunta: string; resposta: string }[] };

function lerFaq(texto: string): Secao[] {
  const secoes: Secao[] = [];
  for (const linha of texto.split("\n")) {
    const itens = secoes.at(-1)?.itens;
    if (linha.startsWith("## ")) secoes.push({ titulo: linha.slice(3), itens: [] });
    else if (/^\*\*\d+\./.test(linha)) itens?.push({ pergunta: linha.replace(/^\*\*|\*\*$/g, ""), resposta: "" });
    else if (itens?.length && linha !== "---") itens[itens.length - 1].resposta += linha + "\n";
  }
  return secoes;
}
const SECOES = lerFaq(FAQ);

export function Faq() {
  const [aberta, setAberta] = useState<string | null>(null);
  return (
    <div className="p-4 space-y-4">
      {SECOES.map((s) => (
        <div key={s.titulo}>
          <p className="text-xs font-bold text-stone-600 uppercase tracking-wider mb-2 px-1">{s.titulo}</p>
          <div className="bg-white rounded-xl shadow-sm overflow-hidden divide-y divide-stone-100">
            {s.itens.map((item) => {
              const sim = aberta === item.pergunta;
              return (
                <div key={item.pergunta}>
                  <button onClick={() => setAberta(sim ? null : item.pergunta)} aria-expanded={sim} className="w-full flex items-start justify-between px-4 py-3.5 text-left gap-2">
                    <span className="text-sm font-semibold text-stone-900 flex-1">{item.pergunta}</span>
                    {sim ? <ChevronUp size={16} className="text-stone-500 mt-0.5" /> : <ChevronDown size={16} className="text-stone-500 mt-0.5" />}
                  </button>
                  {sim && <div className="px-4 pb-4"><Texto>{item.resposta}</Texto></div>}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
