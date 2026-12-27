import { useState } from "react";
import { ChevronDown, ChevronRight, ChevronUp } from "lucide-react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import mesaImg from "../assets/monte-reduzido.jpg";
import coringaImg from "../assets/coringa-reduzido.jpg";
import trincaImg from "../assets/trinca-reduzida.jpg";
import { FAQ, REGRAS } from "../conteudo/textos";

const imagens: Record<string, string> = { "mesa-montada": mesaImg, Coringa: coringaImg, Trinca: trincaImg };

const componentes: Components = {
  h1: ({ children }) => <h1 className="text-2xl leading-tight font-extrabold mb-2">{children}</h1>,
  h2: ({ children }) => <h2 className="text-[23px] leading-tight font-extrabold mt-5 mb-2">{children}</h2>,
  h3: ({ children }) => <h3 className="text-xl font-bold mt-4 mb-1">{children}</h3>,
  p: ({ children }) => <p className="text-[19px] leading-normal mb-2.5">{children}</p>,
  strong: ({ children }) => <strong className="font-bold">{children}</strong>,
  ul: ({ children }) => <ul className="list-disc pl-6 text-[19px] leading-normal space-y-1.5 mb-2.5">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal pl-6 text-[19px] leading-normal space-y-1.5 mb-2.5">{children}</ol>,
  blockquote: ({ children }) => <blockquote className="bg-[#eef4f0] rounded-2xl px-4 pt-3 pb-1 my-3">{children}</blockquote>,
  hr: () => <hr className="border-linha my-5" />,
  table: ({ children }) => <table className="w-full text-lg border-collapse mb-3">{children}</table>,
  th: ({ children }) => <th className="border-b-2 border-linha text-left font-bold py-2 pr-2">{children}</th>,
  td: ({ children }) => <td className="border-b border-linha py-2 pr-2 align-top">{children}</td>,
  img: ({ src, alt }) => <img src={imagens[String(src)] ?? src} alt={alt} loading="lazy" className="w-full rounded-2xl my-3" />,
};

const Texto = ({ children }: { children: string }) => (
  <ReactMarkdown remarkPlugins={[remarkGfm]} components={componentes}>{children}</ReactMarkdown>
);

export function Regras({ onFaq }: { onFaq: () => void }) {
  return (
    <div className="px-4 pt-3 base-segura space-y-3.5">
      <button onClick={onFaq} className="vidro secundario !justify-between pl-6"><span>Perguntas frequentes</span><ChevronRight size={24} /></button>
      <div className="carta rounded-3xl px-5 py-5"><Texto>{REGRAS}</Texto></div>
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
    <div className="px-4 pt-1 base-segura">
      {SECOES.map((s) => (
        <section key={s.titulo} className="pb-3">
          <h2 className="text-[21px] font-extrabold py-2.5">{s.titulo}</h2>
          <div className="space-y-2.5">
            {s.itens.map((item) => {
              const sim = aberta === item.pergunta;
              return (
                <div key={item.pergunta} className="carta rounded-[18px]">
                  <button onClick={() => setAberta(sim ? null : item.pergunta)} aria-expanded={sim} className="w-full min-h-[68px] flex items-center gap-2.5 pl-[18px] pr-3.5 py-3 text-left">
                    <span className="flex-1 text-xl leading-tight font-bold">{item.pergunta}</span>
                    {sim ? <ChevronUp size={24} className="flex-shrink-0" /> : <ChevronDown size={24} className="flex-shrink-0" />}
                  </button>
                  {sim && <div className="px-[18px] pb-3"><Texto>{item.resposta}</Texto></div>}
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
