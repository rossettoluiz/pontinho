import { useEffect, useState } from "react";

/** Guarda o app no aparelho. Só na versão publicada: no `npm run dev` atrapalharia ver as mudanças. */
export function guardarNoAparelho() {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  navigator.serviceWorker.register("/sw.js").catch((e) => console.warn("Sem modo offline", e));
  // Pede ao navegador para não apagar os dados do jogo quando faltar espaço.
  navigator.storage?.persist?.().catch(() => {});
}

/** Fica verdadeiro quando todos os arquivos já estão no aparelho. */
export function useProntoSemInternet(): boolean {
  const [pronto, setPronto] = useState(false);
  useEffect(() => {
    if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
    let vivo = true;
    navigator.serviceWorker.ready.then(() => { if (vivo) setPronto(true); });
    return () => { vivo = false; };
  }, []);
  return pronto;
}
