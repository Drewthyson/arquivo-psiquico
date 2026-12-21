'use client';

import { useState } from 'react';
import { IMAGE_HEIGHT, IMAGE_WIDTH, summaryData, summarySvg } from '@/lib/summary-image';
import type { ResultsMap } from '@/lib/types';

const FILE_NAME = 'arquivo-psiquico-resumo.png';

/** Desenha o SVG num canvas e devolve o PNG. Só funciona no navegador. */
export function svgToPngBlob(svg: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = IMAGE_WIDTH;
        canvas.height = IMAGE_HEIGHT;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('sem canvas');
        ctx.drawImage(img, 0, 0, IMAGE_WIDTH, IMAGE_HEIGHT);
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('sem png'))), 'image/png');
      } catch (e) {
        reject(e);
      }
    };
    img.onerror = () => reject(new Error('svg não carregou'));
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}

function download(blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = FILE_NAME;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Card do dossiê: gera um PNG com o resumo de todos os resultados, sem enviar nada a servidor. */
export function SummaryImageCard({ results }: { results: ResultsMap }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  if (!Object.values(results).some(Boolean)) return null;

  const generate = async () => {
    setBusy(true);
    setFailed(false);
    try {
      const blob = await svgToPngBlob(summarySvg(summaryData(results), window.location.host));
      const file = new File([blob], FILE_NAME, { type: 'image/png' });
      if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: 'Arquivo Psíquico' });
        } catch (e) {
          if ((e as Error)?.name !== 'AbortError') download(blob);
        }
      } else {
        download(blob);
      }
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card">
      <p className="eyebrow">Imagem</p>
      <h3>Resumo em imagem</h3>
      <p>Um resumo de todos os resultados numa imagem só, para mandar ou postar. É gerada aqui no seu navegador.</p>
      <button type="button" className="btn btn-small" onClick={generate} disabled={busy}>
        {busy ? 'Gerando…' : 'Baixar imagem do resumo'}
      </button>
      {failed && (
        <div className="notice notice-bad" role="alert">
          <p>Não foi possível gerar a imagem neste navegador.</p>
        </div>
      )}
    </div>
  );
}
