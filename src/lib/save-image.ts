// Só no navegador: entrega uma imagem pronta à pessoa, sem passar por servidor.

function download(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** No celular abre o compartilhar, se o navegador deixar; senão, baixa o arquivo. */
export async function saveImage(blob: Blob, fileName: string, title: string): Promise<void> {
  const file = new File([blob], fileName, { type: 'image/png' });
  if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title });
    } catch (e) {
      if ((e as Error)?.name !== 'AbortError') download(blob, fileName);
    }
    return;
  }
  download(blob, fileName);
}
