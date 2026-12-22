'use client';

import { type KeyboardEvent, useDeferredValue, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  type Avatar,
  colorLabel,
  type ColorKey,
  OPTION_LABELS,
  type OptionKey,
  OPTIONS,
  paletteFor,
  randomAvatar,
  visibleColors,
  withColor,
  withOption,
} from '@/lib/avatar';
import type { avatarSvg } from '@/lib/avatar-svg';
import { Icon } from './art';

const TABS = [
  { id: 'pelo', label: 'Pelo' },
  { id: 'rosto', label: 'Rosto' },
  { id: 'pose', label: 'Pose e acessórios' },
] as const;
export type EditorTab = (typeof TABS)[number]['id'];

const GROUP_LABELS: Record<OptionKey, string> = {
  pelagem: 'Pelagem',
  orelhas: 'Orelhas',
  olhos: 'Olhos',
  boca: 'Boca',
  pose: 'Pose',
  pescoco: 'Pescoço',
  extra: 'Rosto',
};

/** Recorte das miniaturas: chega perto do que está sendo escolhido. */
const VIEWS: Record<OptionKey, string> = {
  pelagem: '0 0 600 600',
  orelhas: '50 -20 500 500',
  olhos: '130 110 340 340',
  boca: '185 215 230 230',
  pose: '0 0 600 600',
  pescoco: '130 250 340 340',
  extra: '70 0 460 460',
};

function Tiles({
  avatar,
  option,
  build,
  onPick,
}: {
  avatar: Avatar;
  option: OptionKey;
  build: typeof avatarSvg | null;
  onPick: (value: string) => void;
}) {
  const name = useId();
  // As miniaturas acompanham o gato, mas podem atrasar um pouco: o certificado vem primeiro.
  const shown = useDeferredValue(avatar);
  const images = useMemo(
    () =>
      build
        ? OPTIONS[option].map(
            (v) => `data:image/svg+xml,${encodeURIComponent(build(withOption(shown, option, v), 180, VIEWS[option]))}`,
          )
        : null,
    [build, option, shown],
  );
  return (
    <fieldset className="pick">
      <legend>{GROUP_LABELS[option]}</legend>
      <div className="pick-tiles">
        {OPTIONS[option].map((v, i) => (
          <label key={v} className="pick-tile">
            <input type="radio" name={name} value={v} checked={avatar[option] === v} onChange={() => onPick(v)} />
            <span className="pick-face">
              {images ? (
                // eslint-disable-next-line @next/next/no-img-element -- desenho gerado aqui mesmo
                <img src={images[i]} alt="" width={90} height={90} />
              ) : (
                <span className="pick-blank" />
              )}
              <span>{OPTION_LABELS[option][v]}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Colors({
  label,
  avatar,
  color,
  onPick,
}: {
  label: string;
  avatar: Avatar;
  color: ColorKey;
  onPick: (value: string) => void;
}) {
  const name = useId();
  const value = avatar.cores[color];
  const palette = paletteFor(avatar, color);
  const custom = !palette.some((c) => c.value === value);
  return (
    <fieldset className="pick">
      <legend>{label}</legend>
      <div className="pick-colors">
        {palette.map((c) => (
          <label key={c.value} className="swatch" title={c.name}>
            <input
              type="radio"
              name={name}
              value={c.value}
              checked={value === c.value}
              onChange={() => onPick(c.value)}
            />
            <span className="swatch-dot" style={{ background: c.value }} />
            <span className="sr-only">{c.name}</span>
          </label>
        ))}
        <label className="swatch-other" data-on={custom}>
          <input type="color" value={value.toLowerCase()} onChange={(e) => onPick(e.target.value)} />
          <span>Outra cor</span>
        </label>
      </div>
    </fieldset>
  );
}

/** Controles do gato do certificado. Quem mostra o resultado é o próprio certificado, ao lado. */
export function AvatarEditor({
  avatar,
  onChange,
  onReset,
  onDone,
  initialTab = 'pelo',
}: {
  avatar: Avatar;
  onChange: (a: Avatar) => void;
  onReset: () => void;
  onDone: () => void;
  initialTab?: EditorTab;
}) {
  const id = useId();
  const [tab, setTab] = useState<EditorTab>(initialTab);
  const [build, setBuild] = useState<typeof avatarSvg | null>(null);
  const [splitEyes, setSplitEyes] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const tabs = useRef<HTMLDivElement>(null);

  useEffect(() => {
    title.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (build) return;
    let mounted = true;
    // Sem as peças os nomes continuam na tela; o aviso de falha fica por conta do certificado.
    import('@/lib/avatar-svg').then((m) => mounted && setBuild(() => m.avatarSvg)).catch(() => undefined);
    return () => {
      mounted = false;
    };
    // Se a internet falhar, tenta de novo na próxima escolha.
  }, [build, avatar]);

  const wink = avatar.olhos === 'piscando';
  const twoEyes = splitEyes || avatar.cores.irisE !== avatar.cores.irisD;
  const colors = visibleColors(avatar);

  const pickColor = (key: ColorKey, value: string) => {
    const next = withColor(avatar, key, value);
    onChange(key === 'irisE' && !twoEyes ? withColor(next, 'irisD', value) : next);
  };
  const tiles = (option: OptionKey) => (
    <Tiles
      key={option}
      avatar={avatar}
      option={option}
      build={build}
      onPick={(v) => onChange(withOption(avatar, option, v))}
    />
  );
  const color = (key: ColorKey, label = colorLabel(avatar, key)) =>
    colors.includes(key) && (
      <Colors key={key} label={label} avatar={avatar} color={key} onPick={(v) => pickColor(key, v)} />
    );

  const onTabKey = (e: KeyboardEvent) => {
    const now = TABS.findIndex((t) => t.id === tab);
    const to = { ArrowRight: now + 1, ArrowLeft: now - 1, Home: 0, End: TABS.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = (to + TABS.length) % TABS.length;
    setTab(TABS[next].id);
    tabs.current?.querySelectorAll('button')[next]?.focus();
  };

  return (
    <div className="avatar-editor" role="group" aria-labelledby={`${id}-titulo`}>
      <h2 id={`${id}-titulo`} ref={title} tabIndex={-1}>
        Monte seu gato
      </h2>
      <div className="tabs" role="tablist" aria-label="Partes do gato" ref={tabs} onKeyDown={onTabKey}>
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`${id}-aba-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`${id}-painel`}
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${id}-painel`} aria-labelledby={`${id}-aba-${tab}`} className="tab-panel" key={tab}>
        {tab === 'pelo' && (
          <>
            {tiles('pelagem')}
            {color('pelo')}
            {color('desenho')}
            {color('mancha')}
            {color('claro')}
          </>
        )}
        {tab === 'rosto' && (
          <>
            {tiles('orelhas')}
            {tiles('olhos')}
            {color('irisE', !wink && twoEyes ? 'Olho da esquerda' : undefined)}
            {twoEyes && color('irisD')}
            {!wink && (
              <label className="check">
                <input
                  type="checkbox"
                  checked={twoEyes}
                  onChange={(e) => {
                    setSplitEyes(e.target.checked);
                    if (!e.target.checked) onChange(withColor(avatar, 'irisD', avatar.cores.irisE));
                  }}
                />
                <span>Olhos de cores diferentes</span>
              </label>
            )}
            {tiles('boca')}
          </>
        )}
        {tab === 'pose' && (
          <>
            {tiles('pose')}
            {tiles('pescoco')}
            {color('tecido')}
            {avatar.pescoco !== 'nenhum' && color('metal')}
            {tiles('extra')}
            {avatar.pescoco === 'nenhum' && color('metal')}
          </>
        )}
      </div>
      <div className="btn-row editor-actions">
        <button type="button" className="btn btn-primary" onClick={onDone}>
          <Icon name="check" />
          Pronto
        </button>
        <button type="button" className="btn" onClick={() => onChange(randomAvatar())}>
          <Icon name="shuffle" />
          Sortear
        </button>
        <button type="button" className="btn btn-link" onClick={onReset}>
          Voltar ao original
        </button>
      </div>
    </div>
  );
}
