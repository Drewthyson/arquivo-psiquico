'use client';

import { useRef, useState } from 'react';
import { MODULES } from '@/lib/modules';
import { clearAll, exportResults, importResults } from '@/lib/storage';

type Msg = { kind: 'ok' | 'bad'; text: string } | null;

export function ExportImport({ hasResults, onChange }: { hasResults: boolean; onChange: () => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<Msg>(null);

  function doExport() {
    try {
      const data = exportResults();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `arquivo-psiquico-dossie-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      setMsg({ kind: 'ok', text: 'Arquivo baixado. Guarde-o para restaurar seus resultados em outro aparelho.' });
    } catch {
      setMsg({ kind: 'bad', text: 'Não foi possível gerar o arquivo.' });
    }
  }

  async function doImport(file: File) {
    setMsg(null);
    if (file.size > 2_000_000) {
      setMsg({ kind: 'bad', text: 'Arquivo grande demais para ser uma exportação do dossiê.' });
      return;
    }
    try {
      const text = await file.text();
      const { imported, skipped } = importResults(text);
      onChange();
      const names = imported.map((id) => MODULES[id].short).join(', ');
      setMsg({
        kind: imported.length ? 'ok' : 'bad',
        text: imported.length
          ? `Importado: ${names}.${skipped.length ? ` Ignorado: ${skipped.join(', ')}.` : ''}`
          : `Nada foi importado.${skipped.length ? ` Ignorado: ${skipped.join(', ')}.` : ''}`,
      });
    } catch (e) {
      setMsg({ kind: 'bad', text: e instanceof Error ? e.message : 'Não foi possível ler o arquivo.' });
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  function doClear() {
    if (!window.confirm('Apagar todos os resultados e respostas guardados neste navegador? Isso não apaga links já criados.')) return;
    clearAll();
    onChange();
    setMsg({ kind: 'ok', text: 'Tudo apagado deste navegador.' });
  }

  return (
    <div className="card">
      <p className="eyebrow">Seus dados</p>
      <h3>Exportar, importar ou apagar</h3>
      <p>
        Os resultados ficam guardados só neste navegador. Exporte um arquivo para não perder nada ao limpar o histórico
        ou trocar de aparelho; os resultados anteriores vão junto. Ao importar, tudo é recalculado a partir das respostas.
      </p>
      <div className="btn-row">
        <button type="button" className="btn btn-small" onClick={doExport} disabled={!hasResults}>
          Exportar arquivo
        </button>
        <button type="button" className="btn btn-small" onClick={() => fileRef.current?.click()}>
          Importar arquivo
        </button>
        <button type="button" className="btn btn-small btn-link" onClick={doClear}>
          Apagar tudo deste navegador
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void doImport(f);
          }}
        />
      </div>
      {msg && (
        <div className={`notice ${msg.kind === 'ok' ? 'notice-ok' : 'notice-bad'}`} role={msg.kind === 'bad' ? 'alert' : 'status'}>
          <p>{msg.text}</p>
        </div>
      )}
    </div>
  );
}
