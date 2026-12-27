export function dinheiro(v: number): string {
  return (Number(v) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/** Aceita "7,50" e "7.50". Devolve null se não for um valor maior que zero. */
export function lerValor(texto: string): number | null {
  const n = Number(texto.trim().replace(",", "."));
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null;
}

export function diaPorExtenso(ts: number): string {
  const d = new Date(ts);
  const ontem = new Date();
  ontem.setDate(ontem.getDate() - 1);
  if (d.toDateString() === new Date().toDateString()) return "Hoje";
  if (d.toDateString() === ontem.toDateString()) return "Ontem";
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
}

export function hora(ts: number): string {
  return new Date(ts).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

export function faixaDePontos(pontos: number) {
  if (pontos >= 90) return { texto: "text-[#c40a12]", rotulo: "Perigo!" };
  if (pontos >= 75) return { texto: "text-[#a84300]", rotulo: "Atenção" };
  if (pontos >= 60) return { texto: "text-[#7d5200]", rotulo: "Cuidado" };
  return { texto: "text-ganho", rotulo: "Seguro" };
}
