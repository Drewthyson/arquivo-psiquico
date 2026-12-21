import type { ApQuestion } from '../../types';

/**
 * Psicosofia / Attitudinal Psyche (A. Afanasyev): 16 situações, 4 por aspecto.
 * Cada opção descreve uma "posição" do aspecto:
 *  1ª = confiante e unilateral (Self+ / Others−)
 *  2ª = confiante e aberta à troca (Self+ / Others+)
 *  3ª = insegura e defensiva (Self− / Others−)
 *  4ª = despreocupada, cede fácil (Self− / Others+)
 * Na tela as opções aparecem embaralhadas e sem rótulo.
 */
export const AP_QUESTIONS: ApQuestion[] = [
  // ---------------------------------------------------------------- Vontade (V)
  {
    id: 'v1',
    aspect: 'V',
    prompt: 'Um grupo precisa decidir algo e está travado. Você…',
    options: [
      'decide e assume a direção; não precisa de aprovação para isso.',
      'propõe um rumo e chama os outros para construir junto.',
      'hesita com medo de errar ou de parecer mandão — e às vezes compensa sendo duro demais.',
      'deixa alguém decidir; para você tanto faz quem conduz.',
    ],
  },
  {
    id: 'v2',
    aspect: 'V',
    prompt: 'Alguém tenta mandar em você sem ter autoridade real. Por dentro…',
    options: [
      'ignoro com tranquilidade e sigo meu caminho.',
      'converso de igual para igual e a gente negocia.',
      'isso me atinge: ou cedo e me ressinto, ou reajo com força para não parecer frágil.',
      'geralmente acompanho; não vejo grande problema em seguir alguém.',
    ],
  },
  {
    id: 'v3',
    aspect: 'V',
    prompt: 'Sobre seus objetivos de vida…',
    options: [
      'sei o que quero e persigo com firmeza, independentemente do que digam.',
      'tenho objetivos claros, mas gosto de ajustá-los ouvindo pessoas de confiança.',
      'mudo de rumo com frequência e duvido se meus desejos são legítimos.',
      'não penso muito nisso; vou seguindo o que aparece e o que os outros sugerem.',
    ],
  },
  {
    id: 'v4',
    aspect: 'V',
    prompt: 'Sobre liderar e ser liderado…',
    options: [
      'lidero com naturalidade; dar a palavra final me parece óbvio.',
      'gosto de liderar com participação, dividindo as decisões.',
      'liderar me gera tensão: sinto o peso de estar sendo avaliado.',
      'prefiro ser liderado; dar ordens não me atrai.',
    ],
  },

  // ---------------------------------------------------------------- Lógica (L)
  {
    id: 'l1',
    aspect: 'L',
    prompt: 'Alguém contesta uma conclusão sua. Você…',
    options: [
      'explica o raciocínio e mantém a conclusão; raramente muda de ideia num debate.',
      'adora: discute, testa o argumento e muda de opinião se fizer sentido.',
      'fica na defensiva, com receio de parecer ignorante, e evita ou ataca.',
      'não liga muito e aceita a visão do outro sem esforço.',
    ],
  },
  {
    id: 'l2',
    aspect: 'L',
    prompt: 'Sobre suas opiniões em temas complexos…',
    options: [
      'tenho opiniões firmes e as expresso com segurança.',
      'tenho opiniões, mas gosto de construí-las em conversa.',
      'hesito em opinar: sinto que meu raciocínio pode ser criticado.',
      'prefiro confiar em quem entende mais; não faço questão de opinar.',
    ],
  },
  {
    id: 'l3',
    aspect: 'L',
    prompt: 'Ao aprender algo difícil…',
    options: [
      'estudo do meu jeito e chego às minhas próprias conclusões.',
      'aprendo melhor trocando ideias, perguntando e debatendo.',
      'sinto que todo mundo entende mais rápido e me cobro por isso.',
      'pego o essencial e não me aprofundo; teoria não me prende.',
    ],
  },
  {
    id: 'l4',
    aspect: 'L',
    prompt: 'Quando a conversa vira debate intelectual…',
    options: [
      'dou minha análise e encerro; debater por esporte me cansa.',
      'me animo: é das conversas que eu mais gosto.',
      'fico desconfortável e evito me expor.',
      'me desligo e deixo quem gosta discutir.',
    ],
  },

  // ---------------------------------------------------------------- Emoção (E)
  {
    id: 'em1',
    aspect: 'E',
    prompt: 'Quando você sente algo forte…',
    options: [
      'expressa com intensidade, sem se preocupar com a reação dos outros.',
      'compartilha e gosta quando os outros também se abrem.',
      'esconde ou controla: mostrar sentimentos expõe demais.',
      'sente, mas sem drama; emoções não ocupam tanto espaço.',
    ],
  },
  {
    id: 'em2',
    aspect: 'E',
    prompt: 'Alguém diz que você está exagerando nas emoções. Você…',
    options: [
      'não se abala: sabe o que sente e não precisa justificar.',
      'conversa sobre isso e pode rever como se expressou.',
      'se sente ferido e fica pensando nisso por muito tempo.',
      'acha que a pessoa pode ter razão e não dá muita importância.',
    ],
  },
  {
    id: 'em3',
    aspect: 'E',
    prompt: 'Sobre arte, música e o clima emocional de um lugar…',
    options: [
      'sei exatamente o que me emociona e defendo meu gosto.',
      'gosto de trocar impressões e descobrir o que move os outros.',
      'sinto muito, mas desconfio do meu gosto e dos meus sentimentos.',
      'não dou tanta importância; vou no que os outros recomendam.',
    ],
  },
  {
    id: 'em4',
    aspect: 'E',
    prompt: 'Uma pessoa próxima está muito emotiva perto de você. Você…',
    options: [
      'assume o tom emocional do momento e conduz o clima.',
      'acolhe e entra na troca emocional com naturalidade.',
      'fica sem graça e não sabe bem como reagir.',
      'escuta com calma, sem se deixar levar muito.',
    ],
  },

  // ---------------------------------------------------------------- Física (F)
  {
    id: 'f1',
    aspect: 'F',
    prompt: 'Sobre dinheiro, conforto e bens materiais…',
    options: [
      'sei administrar bem e confio nas minhas escolhas práticas.',
      'cuido bem e gosto de trocar dicas e experiências com os outros.',
      'é uma área de ansiedade: sinto que nunca está bom o bastante.',
      'não ligo muito; me viro com pouco e deixo os outros cuidarem disso.',
    ],
  },
  {
    id: 'f2',
    aspect: 'F',
    prompt: 'Sobre aparência e estilo…',
    options: [
      'tenho meu estilo e não mudo pela opinião dos outros.',
      'gosto de cuidar da aparência e de ouvir sugestões.',
      'críticas à minha aparência me incomodam e me comparo bastante.',
      'não me preocupo muito; se for prático, está ótimo.',
    ],
  },
  {
    id: 'f3',
    aspect: 'F',
    prompt: 'Sobre saúde e corpo (sono, exercício, comida)…',
    options: [
      'sei do que meu corpo precisa e faço do meu jeito.',
      'gosto de aprender com os outros e experimentar novos hábitos.',
      'tenho dificuldade e culpa: sinto que deveria cuidar melhor.',
      'não penso muito nisso; sigo o mais fácil ou o que me indicam.',
    ],
  },
  {
    id: 'f4',
    aspect: 'F',
    prompt: 'Algo prático precisa ser resolvido (consertar, organizar, comprar). Você…',
    options: [
      'resolve por conta própria, com segurança e do seu jeito.',
      'resolve junto com alguém, trocando ideias.',
      'hesita e adia, com receio de fazer errado.',
      'deixa para quem gosta disso; não se importa muito com como fica.',
    ],
  },
];

/** Ordem de apresentação intercalando os aspectos. */
export const AP_ORDER = ['v1', 'l1', 'em1', 'f1', 'l2', 'f2', 'v2', 'em2', 'em3', 'v3', 'f3', 'l3', 'f4', 'em4', 'l4', 'v4'];
