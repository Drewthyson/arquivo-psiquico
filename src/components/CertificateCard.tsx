'use client';

import * as m from 'motion/react-m';
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { type Avatar, avatarText, DEFAULT_AVATAR, sanitizeAvatar } from '@/lib/avatar';
import { ANONYMOUS, certificateAlt, type CertificateRow, cleanNickname } from '@/lib/certificate';
import { CERTIFICATE_HEIGHT, CERTIFICATE_WIDTH, drawCertificate } from '@/lib/certificate-draw';
import { saveImage } from '@/lib/save-image';
import { SITE } from '@/lib/site';
import { readLocal, writeLocal } from '@/lib/storage';
import { Icon } from './art';
import { AvatarEditor } from './AvatarEditor';
import { MotionProvider } from './MotionProvider';

const FILE_NAME = 'gato-soquete-certificado.png';
const AVATAR_KEY = 'avatar';
/** Altura do cabeçalho fixo com uma folga; igual ao scroll-padding-top do CSS. */
const HEADER_SPACE = 96;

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
  // O exemplo não lê nem grava nada do visitante.
  const [avatar, setAvatar] = useState<Avatar | null>(() => (example ? null : sanitizeAvatar(readLocal(AVATAR_KEY))));
  const [editing, setEditing] = useState(false);
  const [state, setState] = useState<'drawing' | 'ready' | 'failed'>('drawing');
  const canvas = useRef<HTMLCanvasElement>(null);
  const section = useRef<HTMLElement>(null);
  const editButton = useRef<HTMLButtonElement>(null);
  /** O último gato montado, para voltar a ele depois de "Voltar ao original". */
  const lastAvatar = useRef<Avatar | null>(avatar);
  /** Desenho mais recente; resolve com false se ele falhou. */
  const drawing = useRef<Promise<boolean>>(Promise.resolve(false));
  const name = cleanNickname(nickname);

  useEffect(() => {
    let wanted = true;
    const target = canvas.current;
    if (!target) return;
    const data = { name, date, rows, hide, example, avatar };
    drawing.current = drawCertificate(target, data, () => wanted).then(
      () => {
        if (wanted) setState('ready');
        return true;
      },
      () => {
        if (wanted) setState('failed');
        // Sem as peças do gato, mostra o cartão com a ilustração original; o aviso explica.
        if (wanted && avatar) drawCertificate(target, { ...data, avatar: null }, () => wanted).catch(() => undefined);
        return false;
      },
    );
    return () => {
      wanted = false;
    };
  }, [name, date, rows, hide, example, avatar]);

  const changeAvatar = (next: Avatar | null) => {
    if (next) lastAvatar.current = next;
    setAvatar(next);
    if (!example) writeLocal(AVATAR_KEY, next);
  };

  /** No celular o editor é comprido: ao abrir e ao fechar, volta ao começo do certificado. */
  const showFromTop = () => {
    const el = section.current;
    if (el && el.getBoundingClientRect().top < HEADER_SPACE) el.scrollIntoView({ block: 'start', behavior: 'instant' });
  };

  const openEditor = () => {
    changeAvatar(avatar ?? lastAvatar.current ?? DEFAULT_AVATAR);
    flushSync(() => setEditing(true));
    showFromTop();
  };

  const closeEditor = () => {
    flushSync(() => setEditing(false));
    editButton.current?.focus({ preventScroll: true });
    showFromTop();
  };

  const save = async () => {
    // Espera o desenho mais novo, para nunca baixar o gato anterior.
    let current: Promise<boolean>;
    let ok: boolean;
    do {
      current = drawing.current;
      ok = await current;
    } while (current !== drawing.current);
    if (!ok) return setState('failed');
    canvas.current?.toBlob((blob) => {
      if (!blob) return setState('failed');
      saveImage(blob, FILE_NAME, SITE.brand).catch(() => setState('failed'));
    }, 'image/png');
  };

  return (
    <section
      id="certificado"
      className="certificate no-print"
      aria-labelledby="titulo-certificado"
      data-editing={editing}
      ref={section}
    >
      <div className="certificate-main">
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
              aria-label={
                certificateAlt({ name, date, rows, hide }) +
                (avatar && state !== 'failed' ? ` ${avatarText(avatar)}.` : '')
              }
            />
          </m.div>
        </MotionProvider>
        <div className="certificate-controls">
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
            {!editing && (
              <button type="button" className="btn btn-second" onClick={openEditor} ref={editButton}>
                <Icon name="paw" />
                {avatar ? 'Editar meu gato' : 'Criar meu gato'}
              </button>
            )}
          </div>
          <p className="muted" style={{ margin: '16px 0 0' }}>
            O apelido não é salvo nem enviado.
          </p>
        </div>
      </div>
      {state === 'failed' && (
        <div className="notice notice-bad certificate-failed" role="alert">
          <p>
            {avatar
              ? 'Não foi possível carregar o seu gato. Confira a internet e tente mudar uma peça ou recarregar a página.'
              : 'Não foi possível gerar a imagem neste navegador. Seu dossiê continua aqui embaixo.'}
          </p>
        </div>
      )}
      {editing && avatar && (
        <AvatarEditor
          avatar={avatar}
          onChange={changeAvatar}
          onDone={closeEditor}
          onReset={() => {
            changeAvatar(null);
            closeEditor();
          }}
        />
      )}
    </section>
  );
}
