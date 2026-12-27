import { useCallback, useEffect, useRef, useState } from "react";
import type { Dados } from "../tipos";

// A chave é a mesma da versão anterior: quem já usa o app não perde nada.
const CHAVE = "pontinho-data-v4";
const CHAVE_BACKUP = "pontinho-data-corrompido";
const CHAVE_RASCUNHO = "pontinho-rascunho-rodada";

const VAZIO: Dados = { players: [], matches: [], ledger: [], settlements: [], lastBetValue: 5, lastHasBet: true };

function carregar(): Dados {
  let bruto: string | null = null;
  try {
    bruto = localStorage.getItem(CHAVE);
    if (!bruto) return VAZIO;
    const d = JSON.parse(bruto);
    const lista = (v: unknown) => (Array.isArray(v) ? v : []);
    return {
      players: lista(d.players), matches: lista(d.matches), ledger: lista(d.ledger), settlements: lista(d.settlements),
      lastBetValue: Number(d.lastBetValue) || 5, lastHasBet: d.lastHasBet !== false,
    };
  } catch {
    // Não dá para ler: guarda uma cópia antes que a próxima gravação passe por cima.
    try { if (bruto) localStorage.setItem(CHAVE_BACKUP, bruto); } catch { /* sem espaço */ }
    return VAZIO;
  }
}

function gravar(dados: Dados): boolean {
  try { localStorage.setItem(CHAVE, JSON.stringify(dados)); return true; }
  catch { return false; }
}

export function useDados() {
  const [dados, setDados] = useState<Dados>(carregar);
  const [falhaAoSalvar, setFalhaAoSalvar] = useState(false);
  const atual = useRef(dados);

  const atualizar = useCallback((mudar: (d: Dados) => Dados) => {
    const novo = mudar(atual.current);
    atual.current = novo;
    setDados(novo);
    setFalhaAoSalvar(!gravar(novo));
  }, []);

  // Se o app estiver aberto em duas abas, uma acompanha a outra.
  useEffect(() => {
    const ouvir = (e: StorageEvent) => {
      if (e.key !== CHAVE) return;
      atual.current = carregar();
      setDados(atual.current);
    };
    window.addEventListener("storage", ouvir);
    return () => window.removeEventListener("storage", ouvir);
  }, []);

  return { dados, atualizar, falhaAoSalvar };
}

// ---------- rascunho da rodada: se o celular fechar o app no meio, nada se perde ----------
export type Rascunho = { valores: Record<string, string>; bateuId: string | null };

export function lerRascunho(chave: string): Rascunho | null {
  try {
    const r = JSON.parse(localStorage.getItem(CHAVE_RASCUNHO) ?? "null");
    return r?.chave === chave ? { valores: r.valores ?? {}, bateuId: r.bateuId ?? null } : null;
  } catch { return null; }
}
export function guardarRascunho(chave: string, r: Rascunho) {
  try { localStorage.setItem(CHAVE_RASCUNHO, JSON.stringify({ chave, ...r })); } catch { /* opcional */ }
}
export function limparRascunho() {
  try { localStorage.removeItem(CHAVE_RASCUNHO); } catch { /* opcional */ }
}
