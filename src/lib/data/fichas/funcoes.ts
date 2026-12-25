import { ELEMENT_TEXT, modelA, POSITIONS, quadraOf, SOCIO_CODES, type Quadra } from '../../socionics';
import type { Ficha, SocioElement } from '../../types';

// As oito funções como a Sociônica as define, as mesmas que o teste mede.
// O MBTI usa as mesmas siglas com outros sentidos: não misture as duas descrições.

interface FunctionEntry {
  code: SocioElement;
  /** Nome clássico, com direção: "Lógica introvertida". */
  classic: string;
  /** Segundo nome usado na literatura da Sociônica. */
  alias: string;
  summary: string;
  how: string;
  /** Marcas na fala e frases de exemplo, escritas por nós. */
  speech: { intro: string; examples: string[] };
  /** Como aparece na 1ª, na 4ª e na 5ª posição do Modelo A. */
  base: string;
  vulnerable: string;
  suggestive: string;
}

const FUNCTIONS: FunctionEntry[] = [
  {
    code: 'Ne',
    classic: 'Intuição extrovertida',
    alias: 'intuição das possibilidades',
    summary: 'Enxerga o que algo ou alguém ainda pode virar: ideias, alternativas e talentos escondidos.',
    how: 'Liga assuntos que parecem distantes, compara pontos de vista e gera ideias depressa. O novo e o incomum chamam mais atenção do que aquilo que já está pronto.',
    speech: {
      intro: 'Fala por hipóteses e puxa um assunto a partir de outro.',
      examples: [
        '“E se a gente fizesse ao contrário?”',
        '“Isso me lembra uma coisa que não tem nada a ver, mas…”',
        '“Já pensou no que essa pessoa poderia virar?”',
        '“Tenho umas cinco ideias, escuta só.”',
      ],
    },
    base: 'A pessoa desperta a curiosidade dos outros e gosta do começo das coisas: projetos, assuntos, amizades. Terminar o que começou costuma dar mais trabalho.',
    vulnerable: 'Ideias sem destino claro causam desconfiança. A pessoa prefere novidades que resolvem um problema já existente e não gosta que avaliem o potencial dela.',
    suggestive: 'Admira quem está sempre atrás de algo novo e se apega a quem acredita no potencial dela.',
  },
  {
    code: 'Ni',
    classic: 'Intuição introvertida',
    alias: 'intuição do tempo',
    summary: 'Percebe como as coisas se desenrolam: o que leva a quê, para onde vai e qual é a hora certa.',
    how: 'Põe passado, presente e futuro numa mesma linha e trabalha com imagens mentais. Em vez de abrir muitas opções, segue um rumo só.',
    speech: {
      intro: 'Fala de rumo, de hora certa e por imagens.',
      examples: [
        '“Ainda não é a hora.”',
        '“Já vi esse filme, e sei como termina.”',
        '“No longo prazo, isso se resolve.”',
        '“Tenho a impressão de que algo está para mudar.”',
      ],
    },
    base: 'A pessoa vive bastante na imaginação e costuma prever tendências mesmo com poucos dados. O risco é se desligar do que está em volta ou deixar de agir.',
    vulnerable: 'Prefere cuidar do que está na frente a prever no que vai dar. Calcula mal quanto tempo as coisas levam e depende de planejamento para cumprir horários.',
    suggestive: 'Admira quem sabe dizer para onde as coisas vão e qual é a hora de agir ou de esperar.',
  },
  {
    code: 'Se',
    classic: 'Sensação extrovertida',
    alias: 'sensação da vontade',
    summary: 'Percebe quanta força, pressão ou influência existe numa situação, e quanta é preciso.',
    how: 'Lê quem manda, quem cede e onde está o limite de cada um. Vai direto ao que quer e prefere agir logo a ficar imaginando o que poderia acontecer.',
    speech: {
      intro: 'Fala direta, com palavras de força, posse e limite.',
      examples: [
        '“Deixa comigo, eu resolvo agora.”',
        '“Quem manda aqui?”',
        '“Não recua, aguenta firme.”',
        '“Esse lugar é meu.”',
      ],
    },
    base: 'A pessoa mobiliza os outros, põe as coisas em movimento e encara desafios como testes de vontade. Não gosta que decidam por ela.',
    vulnerable: 'Cobrança e confronto pesam mais do que parecem e podem soar como ameaça pessoal. A pessoa evita invadir o espaço dos outros e fica sem jeito quando precisa pressionar.',
    suggestive: 'Deixada por conta própria, tende à inércia. Faz bem ter por perto alguém que chame para a ação.',
  },
  {
    code: 'Si',
    classic: 'Sensação introvertida',
    alias: 'sensação da experiência',
    summary: 'Percebe o conforto, a saúde e o ritmo do corpo, e o quanto um ambiente é agradável.',
    how: 'Sente em detalhe o efeito das coisas no corpo: temperatura, textura, gosto, cansaço. A partir daí ajusta o ambiente e as atividades até tudo ficar em equilíbrio.',
    speech: {
      intro: 'Fala do corpo, do ambiente e do que agrada aos sentidos.',
      examples: [
        '“Esse sofá acaba com as minhas costas.”',
        '“Que cheiro bom, dá vontade de ficar.”',
        '“Vamos com calma, sem pressa.”',
        '“Está abafado, abre a janela?”',
      ],
    },
    base: 'A pessoa nota cedo qualquer desconforto, seu ou dos outros, e age para aliviar ou sai de perto. Adapta-se ao momento em vez de seguir uma ideia fixa do que deveria querer.',
    vulnerable: 'Conforto e detalhes do ambiente ficam atrás dos objetivos de longo prazo. A pessoa repara pouco nas próprias sensações físicas.',
    suggestive: 'Percebe mal os sinais do próprio corpo e se sente bem com quem cuida disso num clima de confiança.',
  },
  {
    code: 'Te',
    classic: 'Lógica extrovertida',
    alias: 'lógica prática',
    summary: 'Olha para fatos e resultados: como algo funciona, quanto custa e se vale o esforço.',
    how: 'Observa ações, métodos e dados do mundo externo e avalia pelo uso. Bom é o que cumpre a sua função sem desperdício.',
    speech: {
      intro: 'Fala de fatos, de custo e do que dá resultado.',
      examples: [
        '“Quanto isso rende?”',
        '“De onde saiu esse dado?”',
        '“Tem um jeito mais rápido de fazer.”',
        '“Na prática, funciona?”',
      ],
    },
    base: 'A pessoa junta informação sobre o que lhe interessa e procura melhorar o jeito de fazer as coisas. Passar adiante algo que não é exato incomoda.',
    vulnerable: 'Desconfia de informação de segunda mão e confia mais em quem mostra prática. Não gosta de lidar com cobranças de produtividade e de precisão.',
    suggestive: 'Gosta de quem entende do assunto e divide informação confiável. Costuma contar com os outros para saber o jeito mais produtivo de fazer algo.',
  },
  {
    code: 'Ti',
    classic: 'Lógica introvertida',
    alias: 'lógica estrutural',
    summary: 'Procura coerência: categorias, regras e sistemas em que tudo se encaixa.',
    how: 'Compara, classifica e verifica se uma ideia se sustenta sem contradição. Confia mais no próprio raciocínio do que na autoridade de quem falou.',
    speech: {
      intro: 'Fala por definições, critérios e consequências.',
      examples: [
        '“Depende do que você chama de justo.”',
        '“Isso contradiz o que você disse antes.”',
        '“São duas questões diferentes.”',
        '“Se vale para um, vale para todos.”',
      ],
    },
    base: 'A pessoa logo vê o que está fora do lugar num argumento ou numa regra, e refina o próprio sistema o tempo todo. Pode parecer exigente.',
    vulnerable: 'Termos e regras novas parecem arbitrários até a experiência mostrar para que servem. Ser puxada para uma disputa lógica desgasta.',
    suggestive: 'Admira explicações claras e curtas, e precisa de alguém que confirme que o que ela faz tem lógica.',
  },
  {
    code: 'Fe',
    classic: 'Ética extrovertida',
    alias: 'ética das emoções',
    summary: 'Percebe e transmite emoção: o clima de um grupo, o entusiasmo e o humor à mostra.',
    how: 'Nota como o jeito de dizer muda a reação das pessoas e usa voz, gesto e exagero para envolver. Prefere os incômodos ditos às claras.',
    speech: {
      intro: 'Fala com ênfase, exagero e atenção à reação de quem ouve.',
      examples: [
        '“Gente, foi maravilhoso!”',
        '“Que cara é essa? Anima!”',
        '“Fala logo o que está te incomodando.”',
        '“Estou morrendo de rir.”',
      ],
    },
    base: 'A pessoa acompanha o clima em volta e o conduz: anima quem está para baixo ou pede seriedade quando a situação exige.',
    vulnerable: 'Mostrar sentimento forte em público deixa a pessoa exposta, e por isso ela costuma parecer neutra. Não gosta que insistam para que se anime.',
    suggestive: 'Mergulha no trabalho sério e esquece de se divertir. Gosta de quem a deixa à vontade para se soltar.',
  },
  {
    code: 'Fi',
    classic: 'Ética introvertida',
    alias: 'ética das relações',
    summary: 'Percebe a distância entre as pessoas: confiança, afeto, rejeição e o que uma sente pela outra.',
    how: 'Julga pelo efeito em quem está envolvido e cuida dos vínculos próximos. Fala do sentimento a partir de si: “não gostei disso”, em vez de “isso é ruim”.',
    speech: {
      intro: 'Fala do que sente por alguém e de quanto confia.',
      examples: [
        '“Não gostei do jeito que você falou comigo.”',
        '“Nele eu confio.”',
        '“Sinto que a gente se afastou.”',
        '“Isso é coisa que não se faz com um amigo.”',
      ],
    },
    base: 'A pessoa reconhece depressa quem é amigo e quem não é, e avalia o caráter dos outros com firmeza. Pode parecer que está julgando.',
    vulnerable: 'As nuances de uma relação passam despercebidas quando ninguém as diz. Conversas sobre sentimentos íntimos deixam a pessoa sem jeito.',
    suggestive: 'Deseja relações próximas e de confiança, mas não tem certeza de como o outro se sente. Por isso procura pessoas claras sobre o vínculo.',
  },
];

const QUADRAS: Quadra[] = ['Alfa', 'Beta', 'Gama', 'Delta'];

/** Os dois tipos que têm o elemento na posição (0 a 7). */
const typesAt = (el: SocioElement, position: number) => SOCIO_CODES.filter((c) => modelA(c)[position] === el);

function quadrasThatValue(el: SocioElement): Quadra[] {
  const found = new Set(POSITIONS.flatMap((p, i) => (p.valued ? typesAt(el, i).map(quadraOf) : [])));
  return QUADRAS.filter((q) => found.has(q));
}

/** Páginas de onde saiu a definição de cada função. */
const DEFINITIONS = ['sociotype-elements', 'wikisocion-elementos'];

export const FUNCAO_FICHAS: Ficha[] = FUNCTIONS.map((f) => {
  const perceives = f.code[0] === 'N' || f.code[0] === 'S';
  return {
    slug: `funcao-${f.code.toLowerCase()}`,
    system: 'funcoes',
    code: f.code,
    title: ELEMENT_TEXT[f.code].name,
    tagline: f.classic,
    summary: f.summary,
    facts: [
      { label: 'Nome na Sociônica', value: `${f.classic}, ou ${f.alias}` },
      { label: 'Tipo de função', value: perceives ? 'Percepção (irracional)' : 'Julgamento (racional)' },
      { label: 'Quadras que valorizam', value: quadrasThatValue(f.code).join(' e ') },
      { label: 'Base em', value: typesAt(f.code, 0).join(', ') },
      { label: 'Criativa em', value: typesAt(f.code, 1).join(', ') },
    ],
    sections: [
      { heading: 'Como aparece', fontes: DEFINITIONS, paragraphs: [f.how] },
      {
        heading: 'Como aparece na fala',
        fontes: ['wikisocion-vocabulario'],
        paragraphs: [`${f.speech.intro} Os exemplos são nossos. Uma frase solta não define ninguém: o que conta é a repetição.`],
        bullets: f.speech.examples,
      },
      { heading: 'Quando é a função Base', fontes: DEFINITIONS, paragraphs: [f.base] },
      { heading: 'Quando é a Vulnerável', fontes: DEFINITIONS, paragraphs: [f.vulnerable] },
      { heading: 'Quando é a Sugestiva', fontes: DEFINITIONS, paragraphs: [f.suggestive] },
      {
        heading: 'Em cada posição do Modelo A',
        fontes: ['sociotype'],
        bullets: POSITIONS.map((p, i) => `${i + 1}ª · ${p.name} (${p.block}), em ${typesAt(f.code, i).join(' e ')}: ${p.text}.`),
      },
      {
        heading: 'Leia com cautela',
        paragraphs: [
          'As oito funções vêm de Jung (1921), mas as definições daqui são as da Sociônica, as mesmas que o teste usa. O MBTI usa as mesmas siglas com outros sentidos: lá, por exemplo, Si costuma ser a memória do que já foi vivido, e aqui é a percepção do corpo e do conforto. Não encontramos estudos independentes que mostrem oito funções separadas, nem que confirmem as posições do Modelo A.',
        ],
      },
    ],
    related: [...typesAt(f.code, 0), ...typesAt(f.code, 1)].map((c) => `socionics-${c.toLowerCase()}`),
  };
});
