'use client';

import * as m from 'motion/react-m';
import { useEffect, useRef, useState } from 'react';
import { ANONYMOUS, certificateAlt, type CertificateRow, cleanNickname } from '@/lib/certificate';
import { CERTIFICATE_HEIGHT, CERTIFICATE_WIDTH, drawCertificate } from '@/lib/certificate-draw';
import { saveImage } from '@/lib/save-image';
import { SITE } from '@/lib/site';
import { Icon } from './art';
import { MotionProvider } from './MotionProvider';

const FILE_NAME = 'gato-soquete-certificado.png';

/** Certificado dos quatro testes, desenhado e salvo no próprio navegador. */
export function CertificateCard({
  rows,
  date,
  example = false,
  initialName = '',
}: {
  rows: CertificateRow[];
  date: string;
  example?: boolean;
  initialName?: string;
}) {
  const [nickname, setNickname] = useState(initialName);
  const [hide, setHide] = useState(false);
  const [state, setState] = useState<'drawing' | 'ready' | 'failed'>('drawing');
  const canvas = useRef<HTMLCanvasElement>(null);
  const name = cleanNickname(nickname);

  useEffect(() => {
    let wanted = true;
    if (!canvas.current) return;
    drawCertificate(canvas.current, { name, date, rows, hide, example }, () => wanted)
      .then(() => wanted && setState('ready'))
      .catch(() => wanted && setState('failed'));
    return () => {
      wanted = false;
    };
  }, [name, date, rows, hide, example]);

  const save = () => {
    canvas.current?.toBlob((blob) => {
      if (!blob) return setState('failed');
      saveImage(blob, FILE_NAME, SITE.brand).catch(() => setState('failed'));
    }, 'image/png');
  };

  return (
    <section id="certificado" className="certificate no-print" aria-labelledby="titulo-certificado">
      <MotionProvider>
        <m.div
          className="paper"
          initial={{ scale: 1.16, rotate: -5 }}
          whileInView={{ scale: [1.16, 0.985, 1], rotate: [-5, 0.5, 0] }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.34, times: [0, 0.7, 1], ease: 'easeOut' }}
        >
          <canvas
            ref={canvas}
            width={CERTIFICATE_WIDTH}
            height={CERTIFICATE_HEIGHT}
            role="img"
            aria-label={certificateAlt({ name, date, rows, hide })}
          />
        </m.div>
      </MotionProvider>
      <div>
        <h2 id="titulo-certificado">{example ? 'Certificado de exemplo' : 'Seu certificado'}</h2>
        <p>
          {example
            ? 'Resultados de uma pessoa fictícia. Experimente à vontade: nada aqui mexe no seu dossiê.'
            : 'Você concluiu os quatro testes! Personalize o cartão para guardar ou compartilhar.'}
        </p>
        <div className="field">
          <label htmlFor="apelido">Nome ou apelido (opcional)</label>
          <input
            id="apelido"
            value={nickname}
            placeholder={ANONYMOUS}
            autoComplete="off"
            onChange={(e) => setNickname(e.target.value)}
          />
        </div>
        <label className="check">
          <input type="checkbox" checked={hide} onChange={(e) => setHide(e.target.checked)} />
          <span>Ocultar resultados no cartão</span>
        </label>
        <div className="btn-row">
          <button type="button" className="btn btn-primary" onClick={save} disabled={state !== 'ready'}>
            <Icon name="download" />
            Baixar PNG
          </button>
        </div>
        <p className="muted" style={{ margin: '16px 0 0' }}>
          O apelido não é salvo nem enviado.
        </p>
        {state === 'failed' && (
          <div className="notice notice-bad" role="alert">
            <p>Não foi possível gerar a imagem neste navegador. Seu dossiê continua aqui embaixo.</p>
          </div>
        )}
      </div>
    </section>
  );
}
