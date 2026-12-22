/**
 * Baixa uma imagem pronta, sem passar por servidor. Só no navegador.
 * Não usa navigator.share: no Windows ele abre a janela de compartilhar, que não salva o arquivo.
 */
export function saveImage(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
