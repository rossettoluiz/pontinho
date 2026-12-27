/** Copia um texto. Devolve false se o navegador não deixar. */
export async function copiar(texto: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    // Sem https (teste no celular pelo Wi-Fi) ou em navegador antigo: usa o jeito clássico.
    const campo = document.createElement("textarea");
    campo.value = texto;
    campo.readOnly = true;
    campo.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
    document.body.appendChild(campo);
    campo.select();
    campo.setSelectionRange(0, texto.length);
    let copiou = false;
    try { copiou = document.execCommand("copy"); } catch { /* sem permissão */ }
    campo.remove();
    return copiou;
  }
}
