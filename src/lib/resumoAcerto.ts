import type { Transferencia } from "../tipos.ts";
import { dinheiro } from "./formato.ts";

/**
 * Texto do acerto para colar no WhatsApp. Junta por quem recebe, para a chave Pix aparecer uma vez só.
 * Os asteriscos deixam o texto em negrito no WhatsApp.
 */
export function resumoDoAcerto(
  transferencias: Transferencia[], nomeDe: (id: string) => string, pixDe: (id: string) => string, data = new Date(),
): string {
  // O valor em reais vem com um espaço especial, que alguns teclados e apps mostram errado.
  const valor = (v: number) => dinheiro(v).replace(/\u00a0/g, " ");
  const porRecebedor = new Map<string, Transferencia[]>();
  for (const t of transferencias) porRecebedor.set(t.to, [...(porRecebedor.get(t.to) ?? []), t]);

  const blocos = [...porRecebedor].map(([id, lista]) => {
    const total = lista.reduce((s, t) => s + t.amount, 0);
    return [
      `*${nomeDe(id)} recebe ${valor(total)}*`,
      `Pix: ${pixDe(id).trim() || `combinar com ${nomeDe(id)}`}`,
      ...lista.map((t) => `- ${nomeDe(t.from)} paga ${valor(t.amount)}`),
    ].join("\n");
  });
  return [`*Acerto do Pontinho, ${data.toLocaleDateString("pt-BR")}*`, ...blocos].join("\n\n");
}
