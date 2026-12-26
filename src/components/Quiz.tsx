'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BIPOLAR_LABELS, PAIR_LABELS } from '@/lib/data/labels-quiz';
import { LIKERT_LABELS } from '@/lib/data/questions/bigfive';
import { isDeclarable } from '@/lib/declared';
import { getItems, MODULE_IDS, MODULES } from '@/lib/modules';
import { fetchNorms } from '@/lib/norms-client';
import { hashString, seededShuffle } from '@/lib/scoring/stats';
import {
  clearProgress,
  completeModule,
  isPersistent,
  loadProgress,
  loadResults,
  newProgress,
  saveDeclared,
  saveProgress,
  type Progress,
} from '@/lib/storage';
import type { ModuleId, QuizItem } from '@/lib/types';
import { Icon, ModuleBadge } from './art';
import { DeclareStep } from './DeclareStep';
import { HalfGuide } from './HalfGuide';

interface DisplayOption {
  display: number;
  value: number;
  label: string;
  sub?: string;
}

interface Display {
  options: DisplayOption[];
  left?: string;
  right?: string;
}

/** Monta as opções na ordem de tela (sorteada de forma estável para cada pessoa). */
export function buildDisplay(item: QuizItem, seed: number): Display {
  const h = hashString(`${seed}:${item.id}`);
  if (item.kind === 'bipolar' || item.kind === 'pair') {
    const swap = (h & 1) === 1;
    const labels = item.kind === 'pair' ? PAIR_LABELS : BIPOLAR_LABELS;
    return {
      left: swap ? item.b : item.a,
      right: swap ? item.a : item.b,
      options: labels.map(([label, sub], d) => ({ display: d, value: swap ? labels.length - 1 - d : d, label, sub })),
    };
  }
  if (item.kind === 'likert') {
    return { options: LIKERT_LABELS.map((label, d) => ({ display: d, value: d + 1, label })) };
  }
  return {
    options: seededShuffle(item.options, h).map((o, d) => ({ display: d, value: o.value, label: o.text })),
  };
}

function hasAllResults(): boolean {
  const results = loadResults();
  return MODULE_IDS.every((id) => results[id]);
}

export function Quiz({ moduleId }: { moduleId: ModuleId }) {
  const def = MODULES[moduleId];
  const items = useMemo(() => getItems(moduleId), [moduleId]);
  const router = useRouter();

  const [p, setP] = useState<Progress | null>(null);
  const [resumed, setResumed] = useState(false);
  const [hasResult, setHasResult] = useState(false);
  const [persist, setPersist] = useState(true);
  const [finishing, setFinishing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** Resultado já salvo; falta só a pergunta do palpite. */
  const [declaring, setDeclaring] = useState(false);

  /** Para onde ir no fim: ao próprio resultado, ou ao certificado quando este teste completa os quatro. */
  const destination = useRef(`/resultado#${moduleId}`);

  const shownAt = useRef(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const timer = useRef<number | null>(null);
  const latest = useRef<{
    p: Progress | null;
    answer: (o: DisplayOption) => void;
    go: (i: number) => void;
    finish: () => void;
  }>({
    p: null,
    answer: () => {},
    go: () => {},
    finish: () => {},
  });

  // Carrega progresso salvo (só no navegador, depois da hidratação).
  useEffect(() => {
    const saved = loadProgress(moduleId);
    const prog = saved ?? newProgress(moduleId);
    prog.index = Math.min(Math.max(0, prog.index), items.length - 1);
    setResumed(Boolean(saved && Object.keys(saved.answers).length > 0));
    setHasResult(Boolean(loadResults()[moduleId]));
    setPersist(isPersistent());
    setP(prog);
  }, [moduleId, items.length]);

  // Traz a calibração enquanto a pessoa responde. Se não der, o resultado sai sem ela e o dossiê tenta de novo.
  useEffect(() => {
    if (moduleId === 'socionics') fetchNorms().catch(() => undefined);
  }, [moduleId]);

  // A cada pergunta nova: zera o cronômetro e leva o foco ao enunciado (leitores de tela anunciam a pergunta).
  const firstShow = useRef(true);
  useEffect(() => {
    if (p === null) return;
    shownAt.current = performance.now();
    if (firstShow.current) {
      firstShow.current = false;
      return;
    }
    const heading = headingRef.current;
    if (!heading) return;
    // Sem rolagem automática do foco: a ficha só se move se a pergunta estiver fora da vista.
    heading.focus({ preventScroll: true });
    const top = heading.getBoundingClientRect().top;
    if (top < 80 || top > window.innerHeight * 0.6) {
      heading.closest('.question')?.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }, [p?.index, p === null]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  // Atalhos de teclado: 1–5 respondem, ← → navegam, Enter avança.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const cur = latest.current;
      if (!cur.p || e.altKey || e.ctrlKey || e.metaKey) return;
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT', 'SUMMARY'].includes(target.tagName)) return;
      const item = items[cur.p.index];
      const display = buildDisplay(item, cur.p.seed);
      const n = Number(e.key);
      if (Number.isInteger(n) && n >= 1 && n <= display.options.length) {
        e.preventDefault();
        cur.answer(display.options[n - 1]);
      } else if (e.key === 'ArrowLeft') {
        cur.go(cur.p.index - 1);
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        if (cur.p.answers[item.id] === undefined) return;
        if (cur.p.index < items.length - 1) cur.go(cur.p.index + 1);
        else if (e.key === 'Enter') cur.finish();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [items]);

  if (declaring) {
    latest.current = { p: null, answer: () => {}, go: () => {}, finish: () => {} }; // teclado do questionário desligado
    return (
      <div className="quiz">
        <DeclareStep
          moduleId={moduleId}
          onDone={(declared) => {
            saveDeclared(moduleId, declared);
            router.push(destination.current);
          }}
        />
      </div>
    );
  }

  if (!p) {
    return (
      <div className="quiz">
        <p className="muted mono">Carregando o questionário…</p>
      </div>
    );
  }

  const progress = p;
  const ids = new Set(items.map((i) => i.id));
  const answeredCount = Object.keys(progress.answers).filter((k) => ids.has(k)).length;
  const firstUnanswered = items.findIndex((i) => progress.answers[i.id] === undefined);
  const maxReachable = firstUnanswered === -1 ? items.length - 1 : firstUnanswered;
  const item = items[progress.index];
  const display = buildDisplay(item, progress.seed);
  const value = progress.answers[item.id];
  const allDone = answeredCount === items.length;
  const isLast = progress.index === items.length - 1;

  const commit = (next: Progress) => {
    setP(next);
    saveProgress(next);
  };

  const go = (index: number, base: Progress = progress) => {
    if (timer.current) window.clearTimeout(timer.current);
    const i = Math.min(Math.max(0, index), items.length - 1);
    const pending = items.findIndex((it) => base.answers[it.id] === undefined);
    const max = pending === -1 ? items.length - 1 : pending;
    if (i > max || i === base.index) return; // não pula perguntas sem resposta
    commit({ ...base, index: i });
  };

  const answer = (opt: DisplayOption) => {
    const first = progress.answers[item.id] === undefined;
    const elapsed = Math.round(performance.now() - shownAt.current);
    const next: Progress = {
      ...progress,
      answers: { ...progress.answers, [item.id]: opt.value },
      picks: { ...progress.picks, [item.id]: opt.display },
      times: first ? { ...progress.times, [item.id]: elapsed } : progress.times,
    };
    commit(next);
    if (timer.current) window.clearTimeout(timer.current);
    if (progress.index < items.length - 1) {
      timer.current = window.setTimeout(() => go(next.index + 1, next), 260);
    }
  };

  const finish = () => {
    if (!allDone || finishing) return;
    if (timer.current) window.clearTimeout(timer.current);
    setFinishing(true);
    setError(null);
    try {
      const hadAll = hasAllResults();
      completeModule(progress);
      if (!hadAll && hasAllResults()) destination.current = '/resultado#certificado';
      if (isDeclarable(moduleId)) {
        setDeclaring(true);
        window.scrollTo({ top: 0 });
        return;
      }
      router.push(destination.current);
    } catch (e) {
      console.error(e);
      setError(
        'Não foi possível calcular o resultado. Suas respostas continuam salvas — tente de novo ou recomece o módulo.',
      );
      setFinishing(false);
    }
  };

  const restart = () => {
    if (!window.confirm('Apagar as respostas deste teste e começar de novo?')) return;
    clearProgress(moduleId);
    const fresh = newProgress(moduleId);
    setResumed(false);
    commit(fresh);
  };

  latest.current = { p: progress, answer, go: (i) => go(i), finish };

  const groupLabel = `pergunta-${item.id}`;

  return (
    <div className="quiz">
      <div className="quiz-top">
        <div className="who">
          <ModuleBadge id={moduleId} />
          <h1>{def.short}</h1>
        </div>
        <Link href="/teste" className="btn btn-small btn-link">
          Pausar <Icon name="close" />
        </Link>
      </div>
      <div
        className="progress"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={items.length}
        aria-valuenow={answeredCount}
        aria-label="Perguntas respondidas"
      >
        <span style={{ width: `${(answeredCount / items.length) * 100}%` }} />
      </div>

      {resumed && (
        <div className="notice notice-ok">
          <strong>Continuando de onde você parou</strong>
          <p>
            Suas respostas anteriores foram recuperadas.{' '}
            <button type="button" className="btn btn-link" onClick={restart}>
              Prefiro recomeçar
            </button>
          </p>
        </div>
      )}
      {hasResult && answeredCount === 0 && (
        <div className="notice notice-warn">
          <strong>Você já tem um resultado neste módulo</strong>
          <p>
            Ao concluir de novo, ele será substituído. <Link href="/resultado">Ver o dossiê atual</Link>
          </p>
        </div>
      )}
      {!persist && (
        <div className="notice notice-bad">
          <strong>Seu navegador não está deixando salvar</strong>
          <p>Talvez seja uma aba anônima. Você pode responder normalmente, mas não feche a aba até ver o resultado.</p>
        </div>
      )}

      <div className="question">
        <div className="question-meta">
          <span>
            Pergunta {progress.index + 1} de {items.length}
          </span>
          <span aria-live="polite">{answeredCount === 1 ? '1 respondida' : `${answeredCount} respondidas`}</span>
        </div>
        {item.kind === 'bipolar' && <HalfGuide active={item.half} />}
        {/* A chave recria o bloco a cada pergunta, e a entrada em CSS roda sem atrasar a exibição. */}
        <div className="question-body" key={item.id}>
          {(item.kind === 'bipolar' || item.kind === 'pair') && (
            <>
              <h2 id={groupLabel} ref={headingRef} tabIndex={-1}>
                {item.prompt}
              </h2>
              <div className="bipolar">
                <div className="statement">
                  <span className="letter">A</span>
                  <span>{display.left}</span>
                </div>
                <div className="statement">
                  <span className="letter">B</span>
                  <span>{display.right}</span>
                </div>
              </div>
              <div
                className={`scale4${item.kind === 'pair' ? ' scale-pair' : ''}`}
                role="radiogroup"
                aria-labelledby={groupLabel}
              >
                {display.options.map((o) => (
                  <button
                    key={o.display}
                    type="button"
                    role="radio"
                    aria-checked={value === o.value}
                    className="opt"
                    onClick={() => answer(o)}
                  >
                    <span>{o.label}</span>
                    {o.sub && <strong className="mono">{o.sub}</strong>}
                  </button>
                ))}
              </div>
            </>
          )}

          {item.kind === 'likert' && (
            <>
              <h2 id={groupLabel} ref={headingRef} tabIndex={-1}>
                “{item.text}”
              </h2>
              <div className="scale5" role="radiogroup" aria-labelledby={groupLabel}>
                {display.options.map((o) => (
                  <button
                    key={o.display}
                    type="button"
                    role="radio"
                    aria-checked={value === o.value}
                    className="opt"
                    onClick={() => answer(o)}
                  >
                    <span className="key">{o.display + 1}</span>
                    <span>{o.label}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {item.kind === 'choice' && (
            <>
              <h2 id={groupLabel} ref={headingRef} tabIndex={-1}>
                {item.prompt}
              </h2>
              <div className="choice-list" role="radiogroup" aria-labelledby={groupLabel}>
                {display.options.map((o) => (
                  <button
                    key={o.display}
                    type="button"
                    role="radio"
                    aria-checked={value === o.value}
                    className="opt"
                    onClick={() => answer(o)}
                  >
                    <span className="key">{'ABCD'[o.display]}</span>
                    <span>{o.label}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
        {error && (
          <div className="notice notice-bad" role="alert">
            <p>{error}</p>
          </div>
        )}

        <div className="quiz-nav">
          <button
            type="button"
            className="btn btn-link"
            onClick={() => go(progress.index - 1)}
            hidden={progress.index === 0}
          >
            Voltar
          </button>
          {isLast || allDone ? (
            <button type="button" className="btn btn-primary" onClick={finish} disabled={!allDone || finishing}>
              {finishing
                ? 'Calculando…'
                : allDone
                  ? 'Concluir e ver resultado'
                  : `Faltam ${items.length - answeredCount}`}
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => go(progress.index + 1)}
              disabled={value === undefined}
            >
              Próxima
            </button>
          )}
        </div>
      </div>

      <details className="quiz-help">
        <summary>Como responder</summary>
        <p>{def.instructions}</p>
        <p>As teclas 1 a {display.options.length} respondem, e as setas ← → navegam.</p>
      </details>

      <details className="all-questions">
        <summary>Ver todas as perguntas</summary>
        <div className="dots" aria-label="Ir para a pergunta">
          {items.map((it, i) => (
            <button
              key={it.id}
              type="button"
              className="dot"
              data-done={progress.answers[it.id] !== undefined}
              aria-current={i === progress.index ? 'step' : undefined}
              disabled={i > maxReachable}
              onClick={() => go(i)}
              aria-label={`Pergunta ${i + 1}${progress.answers[it.id] !== undefined ? ' (respondida)' : ''}`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </details>

      <p className="kbd-hint">
        {persist ? 'Suas respostas ficam salvas neste navegador. ' : ''}
        <button type="button" className="btn btn-link" onClick={restart}>
          Recomeçar este teste
        </button>
      </p>
    </div>
  );
}
