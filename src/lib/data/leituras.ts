// Lista curada das leituras da comunidade. Cada item só entra aqui depois que o dono do site
// aprova o texto. Regras de conteúdo: ver docs/superpowers/specs/2026-12-21-leituras-comunidade-design.md
// (o teste tests/leituras.test.ts valida a lista inteira).
// Primeira leva aprovada pelo dono em 21/12/2026.
import type { Leitura, LeituraFonte } from '../leituras';

const DADOS: LeituraFonte = {
  label: 'enneagram-personality.com — 120 mil pessoas, amostra online (2025–26)',
  url: 'https://enneagram-personality.com/en/reports/mbti-enneagram-correlation',
};
const INSTITUTO_4_5: LeituraFonte = {
  label: 'Enneagram Institute — confusão entre 4 e 5',
  url: 'https://www.enneagraminstitute.com/?p=128',
};
const PINEY: LeituraFonte = {
  label: "Piney's Typology Resources — Psicosofia (2021)",
  url: 'https://pineytypologyresources.blogspot.com/2021/10/6-attitudinal-psyche.html',
};

const AVISO_PSICOSOFIA =
  ' A ligação entre aspectos da Psicosofia e outros sistemas é pouco estudada e a própria fonte diz que ela não é muito precisa.';

export const LEITURAS: Leitura[] = [
  // ------------------------------------------------------------ MBTI × Eneagrama: tensões
  {
    id: 'infp-5',
    kind: 'tensao',
    a: { system: 'mbti', codes: ['INFP'] },
    b: { system: 'eneagrama', types: [5] },
    titulo: 'INFP + Tipo 5',
    porque:
      'O 5 costuma se afastar dos próprios sentimentos para observar e entender; o INFP decide a partir do que sente e valoriza. Numa amostra online grande, cerca de 1% dos INFP saiu 5, contra 39% no 4. O 4 também é um tipo retraído, e 4 e 5 são uma confusão frequente.',
    deducao: false,
    fontes: [DADOS, INSTITUTO_4_5],
  },
  {
    id: 'esfj-5',
    kind: 'tensao',
    a: { system: 'mbti', codes: ['ESFJ'] },
    b: { system: 'eneagrama', types: [5] },
    titulo: 'ESFJ + Tipo 5',
    porque:
      'O ESFJ se orienta pelo clima do grupo e pela proximidade com as pessoas; o 5 tende a poupar energia e reduzir o contato. Na amostra online, só 0,2% dos ESFJ saiu 5.',
    deducao: true,
    fontes: [DADOS],
  },
  {
    id: 'enfp-esfp-1',
    kind: 'tensao',
    a: { system: 'mbti', codes: ['ENFP', 'ESFP'] },
    b: { system: 'eneagrama', types: [1] },
    titulo: 'ENFP ou ESFP + Tipo 1',
    porque:
      'ENFP e ESFP buscam o novo e o momento presente; o 1 tende a conter impulsos e seguir um padrão interno de certo e errado. Na amostra online, saíram 1 cerca de 2% dos ENFP e 4% dos ESFP.',
    deducao: true,
    fontes: [DADOS],
  },
  {
    id: 'estj-entj-4',
    kind: 'tensao',
    a: { system: 'mbti', codes: ['ESTJ', 'ENTJ'] },
    b: { system: 'eneagrama', types: [4] },
    titulo: 'ESTJ ou ENTJ + Tipo 4',
    porque:
      'ESTJ e ENTJ se guiam por critérios objetivos e por eficiência; o 4 gira em torno da própria identidade e da sensação de ser diferente. Na amostra online, saíram 4 cerca de 1% dos ESTJ e 2% dos ENTJ.',
    deducao: true,
    fontes: [DADOS],
  },
  {
    id: 'istj-7',
    kind: 'tensao',
    a: { system: 'mbti', codes: ['ISTJ'] },
    b: { system: 'eneagrama', types: [7] },
    titulo: 'ISTJ + Tipo 7',
    porque:
      'O ISTJ valoriza a rotina e o que já conhece; o 7 procura novidade e evita se sentir limitado. Na amostra online, cerca de 2% dos ISTJ saiu 7.',
    deducao: true,
    fontes: [DADOS],
  },
  {
    id: 'infj-enfj-8',
    kind: 'tensao',
    a: { system: 'mbti', codes: ['INFJ', 'ENFJ'] },
    b: { system: 'eneagrama', types: [8] },
    titulo: 'INFJ ou ENFJ + Tipo 8',
    porque:
      'INFJ e ENFJ prestam muita atenção no que os outros sentem e costumam evitar atrito; o 8 tende a confrontar e a se impor. Na amostra online, saíram 8 cerca de 2% dos INFJ e 3% dos ENFJ.',
    deducao: true,
    fontes: [DADOS],
  },

  // ------------------------------------------------------------ MBTI × Eneagrama: afinidades
  {
    id: 'entp-7',
    kind: 'afinidade',
    a: { system: 'mbti', codes: ['ENTP'] },
    b: { system: 'eneagrama', types: [7] },
    titulo: 'ENTP + Tipo 7',
    porque: 'Os dois gostam de ideias novas e de possibilidades. Na amostra online, 55% dos ENTP saiu 7.',
    deducao: false,
    fontes: [DADOS],
  },
  {
    id: 'isfp-9',
    kind: 'afinidade',
    a: { system: 'mbti', codes: ['ISFP'] },
    b: { system: 'eneagrama', types: [9] },
    titulo: 'ISFP + Tipo 9',
    porque: 'Os dois tendem a ser tranquilos e a evitar conflito. Na amostra online, 46% dos ISFP saiu 9.',
    deducao: false,
    fontes: [DADOS],
  },
  {
    id: 'isfj-6',
    kind: 'afinidade',
    a: { system: 'mbti', codes: ['ISFJ'] },
    b: { system: 'eneagrama', types: [6] },
    titulo: 'ISFJ + Tipo 6',
    porque:
      'Os dois dão valor à segurança, à lealdade e ao que é conhecido. Na amostra online, 27% dos ISFJ saiu 6.',
    deducao: false,
    fontes: [DADOS],
  },
  {
    id: 'estj-1',
    kind: 'afinidade',
    a: { system: 'mbti', codes: ['ESTJ'] },
    b: { system: 'eneagrama', types: [1] },
    titulo: 'ESTJ + Tipo 1',
    porque: 'Os dois gostam de ordem, regras claras e trabalho bem feito. Na amostra online, 20% dos ESTJ saiu 1.',
    deducao: false,
    fontes: [DADOS],
  },
  {
    id: 'intp-4-5',
    kind: 'afinidade',
    a: { system: 'mbti', codes: ['INTP'] },
    b: { system: 'eneagrama', types: [4, 5] },
    titulo: 'INTP + Tipo 4 ou 5',
    porque:
      'Na amostra online, cerca de 22% dos INTP saiu 4 e outros 22% saíram 5. Como 4 e 5 se confundem com frequência, vale ler as fichas dos dois.',
    deducao: false,
    fontes: [DADOS, INSTITUTO_4_5],
  },

  // ------------------------------------------------------------ Com a Psicosofia (deduções)
  {
    id: 'pensadores-logica-4',
    kind: 'tensao',
    a: { system: 'mbti', codes: ['INTP', 'ISTP', 'ENTJ', 'ESTJ'] },
    b: { system: 'ap', aspect: 'L', positions: [4] },
    titulo: 'INTP, ISTP, ENTJ ou ESTJ + Lógica em 4º',
    porque:
      'Para esses tipos, o raciocínio é a principal ferramenta para decidir. Na Psicosofia, a 4ª posição indica deixar os outros decidirem naquele assunto.' +
      AVISO_PSICOSOFIA,
    deducao: true,
    fontes: [PINEY],
  },
  {
    id: 'istj-isfj-fisica-4',
    kind: 'tensao',
    a: { system: 'mbti', codes: ['ISTJ', 'ISFJ'] },
    b: { system: 'ap', aspect: 'F', positions: [4] },
    titulo: 'ISTJ ou ISFJ + Física em 4º',
    porque:
      'ISTJ e ISFJ costumam se apoiar no conforto, no corpo e no que já conhecem. Na Psicosofia, Física em 4º indica pouco cuidado com essas coisas.' +
      AVISO_PSICOSOFIA,
    deducao: true,
    fontes: [PINEY],
  },
  {
    id: '8-vontade-4',
    kind: 'tensao',
    a: { system: 'eneagrama', types: [8] },
    b: { system: 'ap', aspect: 'V', positions: [4] },
    titulo: 'Tipo 8 + Vontade em 4º',
    porque:
      'O 8 gira em torno de força e controle. Na Psicosofia, Vontade em 4º indica alguém que costuma seguir a decisão dos outros.' +
      ' Algumas vozes da comunidade dizem que a Psicosofia nem se relaciona com o Eneagrama.',
    deducao: true,
    fontes: [PINEY],
  },
];
