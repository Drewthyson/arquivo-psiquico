import type { Ficha } from '../../types';

export interface SignEntry {
  slug: string;
  name: string;
  /** Início aproximado no calendário (mês 1–12, dia). */
  start: [number, number];
  end: [number, number];
  element: 'Fogo' | 'Terra' | 'Ar' | 'Água';
  modality: 'Cardinal' | 'Fixo' | 'Mutável';
  ruler: string;
  keywords: string;
  text: string;
}

export const SIGNS: SignEntry[] = [
  { slug: 'aries', name: 'Áries', start: [3, 21], end: [4, 19], element: 'Fogo', modality: 'Cardinal', ruler: 'Marte', keywords: 'iniciativa, impulso, coragem', text: 'Na tradição astrológica, Áries simboliza o começo: o impulso de agir primeiro, competir e abrir caminho.' },
  { slug: 'touro', name: 'Touro', start: [4, 20], end: [5, 20], element: 'Terra', modality: 'Fixo', ruler: 'Vênus', keywords: 'estabilidade, prazer, persistência', text: 'Touro simboliza a construção lenta e segura, o prazer dos sentidos e o apego ao que é concreto e duradouro.' },
  { slug: 'gemeos', name: 'Gêmeos', start: [5, 21], end: [6, 20], element: 'Ar', modality: 'Mutável', ruler: 'Mercúrio', keywords: 'curiosidade, troca, versatilidade', text: 'Gêmeos simboliza a curiosidade, a comunicação e a mente que circula entre muitos assuntos ao mesmo tempo.' },
  { slug: 'cancer', name: 'Câncer', start: [6, 21], end: [7, 22], element: 'Água', modality: 'Cardinal', ruler: 'Lua', keywords: 'cuidado, memória, pertencimento', text: 'Câncer simboliza o lar, a memória afetiva e o impulso de proteger e nutrir quem é próximo.' },
  { slug: 'leao', name: 'Leão', start: [7, 23], end: [8, 22], element: 'Fogo', modality: 'Fixo', ruler: 'Sol', keywords: 'expressão, generosidade, orgulho', text: 'Leão simboliza a autoexpressão, a criatividade e o desejo de brilhar e ser reconhecido.' },
  { slug: 'virgem', name: 'Virgem', start: [8, 23], end: [9, 22], element: 'Terra', modality: 'Mutável', ruler: 'Mercúrio', keywords: 'análise, utilidade, aperfeiçoamento', text: 'Virgem simboliza o cuidado com os detalhes, o trabalho útil e a vontade de melhorar o que existe.' },
  { slug: 'libra', name: 'Libra', start: [9, 23], end: [10, 22], element: 'Ar', modality: 'Cardinal', ruler: 'Vênus', keywords: 'equilíbrio, parceria, estética', text: 'Libra simboliza a busca de equilíbrio, justiça e harmonia nas relações e nas formas.' },
  { slug: 'escorpiao', name: 'Escorpião', start: [10, 23], end: [11, 21], element: 'Água', modality: 'Fixo', ruler: 'Marte (moderno: Plutão)', keywords: 'intensidade, profundidade, transformação', text: 'Escorpião simboliza a intensidade emocional, o mistério e os processos de crise e renovação.' },
  { slug: 'sagitario', name: 'Sagitário', start: [11, 22], end: [12, 21], element: 'Fogo', modality: 'Mutável', ruler: 'Júpiter', keywords: 'expansão, sentido, liberdade', text: 'Sagitário simboliza a busca de sentido, as viagens — físicas e intelectuais — e o otimismo.' },
  { slug: 'capricornio', name: 'Capricórnio', start: [12, 22], end: [1, 19], element: 'Terra', modality: 'Cardinal', ruler: 'Saturno', keywords: 'ambição, estrutura, responsabilidade', text: 'Capricórnio simboliza a disciplina, as metas de longo prazo e a construção de estruturas sólidas.' },
  { slug: 'aquario', name: 'Aquário', start: [1, 20], end: [2, 18], element: 'Ar', modality: 'Fixo', ruler: 'Saturno (moderno: Urano)', keywords: 'originalidade, coletivo, independência', text: 'Aquário simboliza a originalidade, os ideais coletivos e a independência de pensamento.' },
  { slug: 'peixes', name: 'Peixes', start: [2, 19], end: [3, 20], element: 'Água', modality: 'Mutável', ruler: 'Júpiter (moderno: Netuno)', keywords: 'imaginação, empatia, transcendência', text: 'Peixes simboliza a imaginação, a empatia ampla e a dissolução de fronteiras entre o eu e o outro.' },
];

const pad = (n: number) => String(n).padStart(2, '0');
export const signDates = (s: SignEntry) => `${pad(s.start[1])}/${pad(s.start[0])} a ${pad(s.end[1])}/${pad(s.end[0])}`;

/**
 * Signo solar aproximado para uma data (mês 1–12, dia 1–31).
 * `cusp` = true quando a data está a até 1 dia da troca de signo: o limite exato varia com o ano e o fuso.
 */
export function sunSign(month: number, day: number): { sign: SignEntry; cusp: boolean; other: SignEntry | null } | null {
  if (!(month >= 1 && month <= 12 && day >= 1 && day <= 31)) return null;
  const value = month * 100 + day;
  const idx = SIGNS.findIndex((s) => {
    const a = s.start[0] * 100 + s.start[1];
    const b = s.end[0] * 100 + s.end[1];
    return a <= b ? value >= a && value <= b : value >= a || value <= b;
  });
  if (idx < 0) return null;
  const sign = SIGNS[idx];
  const nearStart = month === sign.start[0] && Math.abs(day - sign.start[1]) <= 1;
  const nearEnd = month === sign.end[0] && Math.abs(day - sign.end[1]) <= 1;
  const other = nearStart ? SIGNS[(idx + 11) % 12] : nearEnd ? SIGNS[(idx + 1) % 12] : null;
  return { sign, cusp: nearStart || nearEnd, other };
}

export const SIGNO_FICHAS: Ficha[] = SIGNS.map((s, i) => ({
  slug: `signo-${s.slug}`,
  system: 'signos',
  code: s.name,
  title: s.keywords.split(',')[0].trim().replace(/^./, (c) => c.toUpperCase()),
  tagline: `${s.element} · ${s.modality} · ${signDates(s)}`,
  summary: s.text,
  facts: [
    { label: 'Período aproximado', value: signDates(s) },
    { label: 'Elemento', value: s.element },
    { label: 'Modalidade', value: s.modality },
    { label: 'Regente tradicional', value: s.ruler },
    { label: 'Palavras-chave simbólicas', value: s.keywords },
  ],
  sections: [
    { heading: 'Na tradição astrológica', paragraphs: [s.text] },
    {
      heading: 'O que a ciência diz',
      paragraphs: [
        'Signos são um sistema simbólico e cultural, não uma medida de personalidade. No experimento duplo-cego de Carlson (1985), publicado na Nature, astrólogos não conseguiram associar mapas natais a perfis de personalidade acima do acaso. Uma revisão de mais de 40 estudos controlados chegou à mesma conclusão (Dean & Kelly, 2003), e um estudo de grande escala não encontrou relação entre data de nascimento e traços de personalidade ou inteligência (Hartmann et al., 2006).',
      ],
    },
    {
      heading: 'Datas de transição',
      paragraphs: [
        'As datas são aproximadas: o momento exato em que o Sol muda de signo varia um pouco a cada ano e depende do fuso horário. Quem nasceu perto da troca precisa de uma efeméride para saber o signo solar exato.',
      ],
    },
  ],
  related: [`signo-${SIGNS[(i + 11) % 12].slug}`, `signo-${SIGNS[(i + 1) % 12].slug}`],
}));
