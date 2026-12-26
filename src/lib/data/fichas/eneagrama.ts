import type { EnneaType, Ficha, Instinct, Section } from '../../types';
import { INSTINTOS_ENEAGRAMA, TIPOS_ENEAGRAMA } from './eneagrama-comunidade';

interface SubtypeEntry {
  name: string;
  text: string;
}

interface EnneaEntry {
  type: EnneaType;
  title: string;
  tagline: string;
  summary: string;
  desire: string;
  fear: string;
  passion: string;
  fixation: string;
  defense: string;
  how: string;
  subtypes: Record<Instinct, SubtypeEntry>;
}

export const INSTINCT_NAMES: Record<Instinct, string> = {
  sp: 'Autopreservação',
  so: 'Social',
  sx: 'Sexual (um a um)',
};

const TRIAD: Record<number, string> = {
  1: 'Instintiva (raiva)',
  8: 'Instintiva (raiva)',
  9: 'Instintiva (raiva)',
  2: 'Emocional (vergonha / imagem)',
  3: 'Emocional (vergonha / imagem)',
  4: 'Emocional (vergonha / imagem)',
  5: 'Mental (medo)',
  6: 'Mental (medo)',
  7: 'Mental (medo)',
};

/** Direções de estresse e crescimento (linhas internas do eneagrama). */
const STRESS: Record<number, number> = { 1: 4, 2: 8, 3: 9, 4: 2, 5: 7, 6: 3, 7: 1, 8: 5, 9: 6 };
const GROWTH: Record<number, number> = { 1: 7, 2: 4, 3: 6, 4: 1, 5: 8, 6: 9, 7: 5, 8: 2, 9: 3 };

export const ENNEA_ENTRIES: EnneaEntry[] = [
  {
    type: 1,
    title: 'O Perfeccionista',
    tagline: 'Integridade, critério e um crítico interno incansável',
    summary: 'Quer fazer o certo e melhorar o mundo, mas carrega uma voz interna que nunca fica totalmente satisfeita.',
    desire: 'Ser íntegro e correto',
    fear: 'Ser mau, corrompido ou defeituoso',
    passion: 'Ira (contida, vira ressentimento)',
    fixation: 'Ressentimento e crítica',
    defense: 'Formação reativa',
    how: 'Percebe rápido o que está fora do lugar e sente responsabilidade pessoal por corrigir. A raiva costuma ser contida e aparecer como irritação, rigidez ou tom de correção. No melhor, é ético, justo e confiável; no pior, intolerante consigo e com os outros.',
    subtypes: {
      sp: { name: 'Preocupação', text: 'Volta o perfeccionismo para si e para a segurança material: tenta fazer tudo direito para não falhar. É o 1 mais ansioso e autocrítico.' },
      so: { name: 'Inadaptabilidade', text: 'Vira modelo do jeito certo de fazer as coisas no grupo e defende regras e padrões com firmeza de professor.' },
      sx: { name: 'Zelo', text: 'Volta o impulso de corrigir para fora e para as relações próximas; é o 1 mais intenso, reformador e explosivo.' },
    },
  },
  {
    type: 2,
    title: 'O Prestativo',
    tagline: 'Generosidade que, no fundo, quer ser indispensável',
    summary: 'Percebe as necessidades alheias e se oferece para ajudar, muitas vezes esquecendo das próprias.',
    desire: 'Ser amado e necessário',
    fear: 'Ser indesejado ou dispensável',
    passion: 'Orgulho',
    fixation: 'Lisonja',
    defense: 'Repressão das próprias necessidades',
    how: 'Lê as pessoas com facilidade e se ajusta ao que cada uma precisa. A ajuda é sincera, mas pode carregar a expectativa de reconhecimento. Tem dificuldade em pedir e em dizer não, e pode se ressentir quando a dedicação não é retribuída.',
    subtypes: {
      sp: { name: 'Privilégio', text: 'Conquista afeto de forma mais charmosa e infantil; quer ser cuidado e ter um lugar especial sem precisar pedir.' },
      so: { name: 'Ambição', text: 'Ajuda de forma estratégica, buscando influência e um papel importante no grupo; é o 2 mais “poderoso”.' },
      sx: { name: 'Sedução', text: 'Concentra a energia em conquistar uma pessoa específica; intenso, apaixonado e determinado no vínculo.' },
    },
  },
  {
    type: 3,
    title: 'O Realizador',
    tagline: 'Eficiência, imagem e resultados visíveis',
    summary: 'Adapta-se ao que cada ambiente valoriza para vencer, com o risco de confundir quem é com o que realiza.',
    desire: 'Ter valor e ser admirado',
    fear: 'Não ter valor e fracassar',
    passion: 'Vaidade (autoengano)',
    fixation: 'Imagem',
    defense: 'Identificação com o papel',
    how: 'Focado em metas, prático e motivado por conquistas. Lê rapidamente o que é valorizado e se ajusta. Pode desligar as emoções para manter o desempenho e ter dificuldade de descansar sem se sentir improdutivo.',
    subtypes: {
      sp: { name: 'Segurança', text: 'Busca sucesso discreto e estabilidade material; trabalha muito e quer ser bom sem parecer vaidoso.' },
      so: { name: 'Prestígio', text: 'Quer reconhecimento público e status no grupo; é o 3 mais visível, competitivo e atento à imagem.' },
      sx: { name: 'Atratividade', text: 'Coloca a energia em ser atraente e em apoiar o sucesso de alguém próximo, escondendo a própria ambição.' },
    },
  },
  {
    type: 4,
    title: 'O Singular',
    tagline: 'Profundidade emocional e busca de identidade',
    summary: 'Sente que algo essencial lhe falta e busca, na intensidade e na autenticidade, uma identidade própria.',
    desire: 'Ser autêntico e encontrar a própria identidade',
    fear: 'Não ter identidade nem significado',
    passion: 'Inveja',
    fixation: 'Melancolia',
    defense: 'Introjeção',
    how: 'Sensível, introspectivo e atento ao que é belo, trágico ou verdadeiro. Compara-se com quem parece ter o que lhe falta e pode oscilar entre se sentir especial e se sentir defeituoso.',
    subtypes: {
      sp: { name: 'Tenacidade', text: 'Sofre em silêncio e aguenta muito sem reclamar; é o 4 mais estoico, que transforma dor em esforço.' },
      so: { name: 'Vergonha', text: 'Sente-se inferior aos outros e expõe o próprio sofrimento; é o 4 mais melancólico e autocrítico.' },
      sx: { name: 'Competição', text: 'Transforma a inveja em competição e intensidade; é o 4 mais expressivo, exigente e combativo.' },
    },
  },
  {
    type: 5,
    title: 'O Observador',
    tagline: 'Conhecimento, autonomia e economia de energia',
    summary: 'Recolhe-se para observar e entender, e protege com cuidado seu tempo, espaço e energia.',
    desire: 'Ser competente e capaz',
    fear: 'Ser invadido, esgotado ou incapaz',
    passion: 'Avareza (retenção)',
    fixation: 'Retenção',
    defense: 'Isolamento',
    how: 'Curioso, analítico e reservado. Prefere entender antes de agir e precisa de tempo a sós. Pode minimizar necessidades e afetos para não depender de ninguém.',
    subtypes: {
      sp: { name: 'Castelo', text: 'Protege seu refúgio e seus limites; é o 5 mais recluso, que quer ter tudo de que precisa sem depender de ninguém.' },
      so: { name: 'Totem', text: 'Busca o conhecimento superior e se liga a ideais e grupos de especialistas; é o 5 mais intelectual.' },
      sx: { name: 'Confidência', text: 'Procura um vínculo íntimo e absoluto com alguém; é mais romântico e emotivo do que parece.' },
    },
  },
  {
    type: 6,
    title: 'O Leal',
    tagline: 'Segurança, lealdade e um radar para riscos',
    summary: 'Antecipa o que pode dar errado e busca pessoas e estruturas confiáveis — ou desconfia delas.',
    desire: 'Ter segurança e apoio',
    fear: 'Ficar sem apoio nem orientação',
    passion: 'Medo',
    fixation: 'Dúvida',
    defense: 'Projeção',
    how: 'Responsável, leal e atento a riscos. Pode reagir ao medo se protegendo (fóbico) ou partindo para o enfrentamento (contrafóbico). Questiona autoridades até que provem ser confiáveis.',
    subtypes: {
      sp: { name: 'Calor', text: 'Busca segurança em alianças e afeto; é o 6 mais medroso, caloroso e cauteloso.' },
      so: { name: 'Dever', text: 'Busca segurança em regras, deveres e referências claras; é o 6 mais certinho e intelectual.' },
      sx: { name: 'Força', text: 'Enfrenta o medo partindo para cima; é o 6 contrafóbico, intimidador e desafiador.' },
    },
  },
  {
    type: 7,
    title: 'O Entusiasta',
    tagline: 'Possibilidades, prazer e fuga da dor',
    summary: 'Mantém as opções abertas e procura experiências estimulantes, evitando o que limita ou dói.',
    desire: 'Ser satisfeito e livre',
    fear: 'Ficar preso na dor ou na privação',
    passion: 'Gula (de experiências)',
    fixation: 'Planejamento',
    defense: 'Racionalização',
    how: 'Otimista, rápido e versátil. Planeja o próximo prazer antes de terminar o atual. Pode evitar compromissos profundos e reformular qualquer frustração como algo positivo.',
    subtypes: {
      sp: { name: 'Guardiões do castelo', text: 'Garante prazer e segurança com uma rede de pessoas e oportunidades; é o 7 mais prático e esperto.' },
      so: { name: 'Sacrifício', text: 'Adia o próprio prazer para servir a um ideal ou a um grupo; é o 7 mais idealista.' },
      sx: { name: 'Fascinação', text: 'Idealiza pessoas e possibilidades e vive no “como poderia ser”; é o 7 mais sonhador.' },
    },
  },
  {
    type: 8,
    title: 'O Desafiador',
    tagline: 'Força, controle e proteção',
    summary: 'Enfrenta de frente, protege os seus e evita a todo custo parecer vulnerável.',
    desire: 'Proteger a si e controlar o próprio destino',
    fear: 'Ser controlado ou ferido',
    passion: 'Luxúria (excesso)',
    fixation: 'Vingança',
    defense: 'Negação',
    how: 'Direto, intenso e decidido. Gosta de desafios e testa a força dos outros. Por trás da armadura costuma haver lealdade e generosidade com quem confia.',
    subtypes: {
      sp: { name: 'Satisfação', text: 'Foca em garantir sobrevivência e recursos; é o 8 mais pragmático, territorial e de poucas palavras.' },
      so: { name: 'Solidariedade', text: 'Usa a força para proteger o grupo e os mais fracos; é o 8 mais leal e protetor.' },
      sx: { name: 'Possessividade', text: 'Quer intensidade e controle nas relações próximas; é o 8 mais carismático e provocador.' },
    },
  },
  {
    type: 9,
    title: 'O Pacificador',
    tagline: 'Harmonia, acolhimento e esquecimento de si',
    summary: 'Mantém a paz, acolhe pontos de vista diferentes e pode acabar esquecendo do que ele mesmo quer.',
    desire: 'Ter paz interior e exterior',
    fear: 'Perda, separação e conflito',
    passion: 'Preguiça de si (acídia)',
    fixation: 'Indolência',
    defense: 'Narcotização',
    how: 'Tranquilo, receptivo e conciliador. Enxerga todos os lados e evita confrontos. Pode adiar decisões e se distrair com tarefas pequenas para não lidar com o que realmente importa.',
    subtypes: {
      sp: { name: 'Apetite', text: 'Busca conforto em rotinas, comida e hobbies; é o 9 mais caseiro e prático.' },
      so: { name: 'Participação', text: 'Funde-se ao grupo e trabalha muito por ele, escondendo o próprio cansaço; é o 9 mais ativo.' },
      sx: { name: 'Fusão', text: 'Funde-se a uma pessoa amada e assume os interesses dela como seus; é o 9 mais doce e dependente.' },
    },
  },
];

export function subtypeName(code: string): string | null {
  const m = /^(sp|so|sx)([1-9])$/.exec(code);
  if (!m) return null;
  const entry = ENNEA_ENTRIES.find((e) => e.type === Number(m[2]));
  return entry ? entry.subtypes[m[1] as Instinct].name : null;
}

/** Abre a lista de sinais: o traço vem dos autores, a cena não. */
const SINAIS_NOTA = 'Os autores descrevem o traço; as cenas são exemplos nossos.';

/** Quem é citado em "Onde os autores discordam" de cada tipo. */
const DIVERGENCIA_FONTES: Record<EnneaType, string[]> = {
  1: ['enneagram-institute-tipos', 'chestnut-paes-subtipos'],
  2: ['eclectic-eneagrama', 'chestnut-paes-subtipos'],
  3: ['sociotype-eneagrama'],
  4: ['eclectic-eneagrama', 'chestnut-paes-subtipos'],
  5: ['enneagram-institute-tipos', 'sociotype-eneagrama'],
  6: ['chestnut-paes-subtipos', 'sociotype-eneagrama'],
  7: ['eclectic-eneagrama', 'chestnut-paes-subtipos'],
  8: ['sociotype-eneagrama', 'chestnut-paes-subtipos'],
  9: ['enneagram-institute-tipos', 'chestnut-paes-subtipos'],
};

export const ENEAGRAMA_FICHAS: Ficha[] = ENNEA_ENTRIES.map((e) => {
  const left = e.type === 1 ? 9 : e.type - 1;
  const right = e.type === 9 ? 1 : e.type + 1;
  const t = TIPOS_ENEAGRAMA[e.type];
  return {
    slug: `eneagrama-${e.type}`,
    system: 'eneagrama',
    code: `Tipo ${e.type}`,
    title: e.title,
    tagline: e.tagline,
    summary: e.summary,
    facts: [
      { label: 'Desejo central', value: e.desire },
      { label: 'Medo central', value: e.fear },
      { label: 'Paixão', value: e.passion },
      { label: 'Fixação', value: e.fixation },
      { label: 'Defesa', value: e.defense },
      { label: 'Tríade', value: TRIAD[e.type] },
      { label: 'Asas possíveis', value: `${e.type}w${left} ou ${e.type}w${right}` },
      { label: 'Estresse → / Crescimento →', value: `Tipo ${STRESS[e.type]} / Tipo ${GROWTH[e.type]}` },
    ],
    sections: [
      {
        heading: 'O que move por dentro',
        paragraphs: t.move,
        fontes: ['sociotype-eneagrama', 'enneagram-institute-tipos'],
      },
      {
        heading: 'Como costuma funcionar',
        paragraphs: [e.how],
        fontes: ['enneagram-institute-tipos', 'sociotype-eneagrama'],
      },
      {
        heading: 'Sinais no dia a dia',
        paragraphs: [SINAIS_NOTA],
        bullets: t.sinais,
        fontes: ['sociotype-eneagrama', 'eclectic-eneagrama'],
        deducao: true,
      },
      {
        heading: 'As duas asas',
        paragraphs: [
          'A asa é o tipo vizinho que dá um tempero ao principal. O Enneagram Institute diz que uma das duas costuma pesar mais; outras escolas dizem que as duas contam igual.',
        ],
        bullets: [left, right].map((w, i) => `${e.type}w${w}, com asa ${w}: ${t.asas[i]}`),
        fontes: ['sociotype-eneagrama-asas', 'enneagram-institute-tipos'],
      },
      {
        heading: 'Sob pressão e quando cresce',
        paragraphs: [
          'Estas mudanças foram descritas por Riso e Hudson. Segundo o Sociotype, Naranjo não concordava com uma linha boa e outra ruim: para ele, os dois tipos ligados ficam disponíveis o tempo todo.',
        ],
        bullets: [
          `Sob pressão, lembra o lado difícil do tipo ${STRESS[e.type]}. ${t.pressao}`,
          `Quando cresce, ganha o lado bom do tipo ${GROWTH[e.type]}. ${t.cresce}`,
        ],
        fontes: ['sociotype-eneagrama-linhas', 'enneagram-institute-tipos', 'sociotype-eneagrama'],
      },
      {
        heading: 'Com quem costuma ser confundido',
        bullets: t.confunde.map((c) => `Tipo ${c.type}: ${c.text}`),
        fontes: ['enneagram-institute-confusoes', 'sociotype-eneagrama', 'eclectic-eneagrama'],
      },
      {
        heading: 'Os três subtipos (Naranjo)',
        fontes: ['naranjo-1994', 'chestnut-paes-subtipos'],
        bullets: (['sp', 'so', 'sx'] as Instinct[]).map(
          (i) => `${i.toUpperCase()}${e.type} · ${e.subtypes[i].name}: ${e.subtypes[i].text}`,
        ),
      },
      {
        heading: 'O contratipo',
        paragraphs: [
          `Em cada tipo, um dos três subtipos vai contra o jeito mais conhecido e, por isso, é o mais difícil de reconhecer. Aqui é o de instinto ${INSTINCT_NAMES[t.contratipo.inst].toLowerCase()} (${t.contratipo.inst.toUpperCase()}${e.type}).`,
          t.contratipo.text,
        ],
        fontes: ['chestnut-paes-subtipos', 'sociotype-eneagrama-subtipos'],
      },
      {
        heading: 'Onde os autores discordam',
        paragraphs: [t.divergencia],
        fontes: DIVERGENCIA_FONTES[e.type],
      },
      {
        heading: 'Leia com cautela',
        paragraphs: [
          'O Eneagrama da personalidade ganhou a forma atual nos anos 1960–70, com Oscar Ichazo e Claudio Naranjo (Naranjo, 1994). Uma revisão sistemática de 104 amostras (Hook et al., 2021) encontrou evidência mista de confiabilidade e validade: as escalas se relacionam de forma coerente com o Big Five, mas as análises fatoriais costumam encontrar menos de nove fatores, e há pouca pesquisa sobre asas e movimentos entre tipos. Use como mapa de reflexão sobre motivações, não como diagnóstico.',
        ],
      },
    ],
    related: [`eneagrama-${left}`, `eneagrama-${right}`, 'instinto-sp', 'instinto-so', 'instinto-sx'],
  };
});

// ---------------------------------------------------------------- Instintos

const INSTINCT_CAUTION = {
  heading: 'Leia com cautela',
  paragraphs: [
    'Os três instintos vêm de Oscar Ichazo, e os 27 subtipos foram descritos por Naranjo (1994). Não encontramos estudos revisados por pares que testem essa parte da teoria: ela tem ainda menos base que os nove tipos do Eneagrama.',
  ],
};

/** Partes tiradas da comunidade, iguais na forma para os três instintos. */
function instinctSections(inst: Instinct): Section[] {
  const i = INSTINTOS_ENEAGRAMA[inst];
  return [
    {
      heading: 'Sinais no dia a dia',
      paragraphs: [SINAIS_NOTA],
      bullets: i.sinais,
      fontes: ['sociotype-eneagrama-subtipos', 'eclectic-eneagrama'],
      deducao: true,
    },
    {
      heading: 'O que costuma ser confundido',
      bullets: i.confunde,
      fontes: ['sociotype-eneagrama-subtipos', 'eclectic-eneagrama'],
      deducao: true,
    },
    {
      heading: 'Onde os autores discordam',
      paragraphs: [i.divergencia],
      fontes:
        inst === 'so'
          ? ['eclectic-eneagrama', 'chestnut-paes-subtipos', 'sociotype-eneagrama-subtipos']
          : ['sociotype-eneagrama-subtipos', 'chestnut-paes-subtipos'],
    },
  ];
}

export const INSTINTO_FICHAS: Ficha[] = [
  {
    slug: 'instinto-sp',
    system: 'instintos',
    code: 'SP',
    title: 'Autopreservação',
    tagline: 'Segurança, conforto e recursos',
    summary: 'Direciona a energia para saúde, dinheiro, casa e bem-estar físico.',
    facts: [
      { label: 'Foco', value: 'Sobrevivência, conforto, rotina, recursos' },
      { label: 'Pergunta típica', value: '“Estou seguro e bem abastecido?”' },
    ],
    sections: [
      {
        heading: 'Como aparece',
        fontes: ['sociotype-eneagrama-subtipos', 'chestnut-paes-subtipos'],
        paragraphs: [
          'Quem tem o instinto de autopreservação em primeiro lugar pensa antes nas condições práticas: horário, comida, cansaço, dinheiro, temperatura. Tende a ser prudente, caseiro e atento à saúde e à estabilidade.',
        ],
      },
      {
        heading: 'Quando é o instinto “cego”',
        deducao: true,
        paragraphs: [
          'Quando é o último da ordem, a pessoa pode descuidar de sono, finanças e saúde, e só perceber o desgaste quando ele já virou problema.',
        ],
      },
      ...instinctSections('sp'),
      INSTINCT_CAUTION,
    ],
    related: ['instinto-so', 'instinto-sx'],
  },
  {
    slug: 'instinto-so',
    system: 'instintos',
    code: 'SO',
    title: 'Social',
    tagline: 'Pertencimento, papel e grupo',
    summary: 'Direciona a energia para o lugar que ocupa nos grupos, as regras coletivas e a contribuição.',
    facts: [
      { label: 'Foco', value: 'Grupos, status, reputação, causas' },
      { label: 'Pergunta típica', value: '“Qual é o meu lugar aqui?”' },
    ],
    sections: [
      {
        heading: 'Como aparece',
        fontes: ['sociotype-eneagrama-subtipos', 'chestnut-paes-subtipos'],
        paragraphs: [
          'Quem tem o instinto social em primeiro lugar lê rapidamente hierarquias, alianças e regras não ditas. Preocupa-se com reputação, contribuição e pertencimento, e costuma se envolver com comunidades, causas e redes.',
        ],
      },
      {
        heading: 'Quando é o instinto “cego”',
        deducao: true,
        paragraphs: [
          'Quando é o último da ordem, a pessoa pode ignorar dinâmicas de grupo, parecer alheia a convenções e se surpreender com consequências sociais das próprias escolhas.',
        ],
      },
      ...instinctSections('so'),
      INSTINCT_CAUTION,
    ],
    related: ['instinto-sp', 'instinto-sx'],
  },
  {
    slug: 'instinto-sx',
    system: 'instintos',
    code: 'SX',
    title: 'Sexual (um a um)',
    tagline: 'Intensidade, química e fusão',
    summary: 'Direciona a energia para vínculos intensos um a um e para aquilo que fascina.',
    facts: [
      { label: 'Foco', value: 'Química, intensidade, atração, entrega' },
      { label: 'Pergunta típica', value: '“O que (ou quem) me faz sentir vivo?”' },
    ],
    sections: [
      {
        heading: 'Como aparece',
        fontes: ['sociotype-eneagrama-subtipos', 'chestnut-paes-subtipos'],
        paragraphs: [
          'Apesar do nome, não se trata só de sexualidade: é a busca por intensidade e conexão profunda com uma pessoa, uma ideia ou uma experiência. Conversas superficiais cansam; o interesse, quando vem, é concentrado e total.',
        ],
      },
      {
        heading: 'Quando é o instinto “cego”',
        deducao: true,
        paragraphs: [
          'Quando é o último da ordem, a pessoa pode evitar intensidade e exposição, preferindo vínculos estáveis e previsíveis, e ter dificuldade em se entregar.',
        ],
      },
      ...instinctSections('sx'),
      INSTINCT_CAUTION,
    ],
    related: ['instinto-sp', 'instinto-so'],
  },
];
