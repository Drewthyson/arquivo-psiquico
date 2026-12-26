import { permutations } from '../../scoring/stats';
import type { ApAspect, Ficha } from '../../types';
import { AREAS_PSICOSOFIA, TIPOS_PSICOSOFIA } from './ap-comunidade';

export const ASPECT_NAMES: Record<ApAspect, string> = {
  V: 'Vontade',
  L: 'Lógica',
  E: 'Emoção',
  F: 'Física',
};

const ASPECT_SCOPE: Record<ApAspect, string> = {
  V: 'desejos, decisões, poder e liderança',
  L: 'pensamento, opiniões, conhecimento e argumentação',
  E: 'sentimentos, expressão emocional, arte e clima',
  F: 'corpo, saúde, dinheiro, conforto e aparência',
};

export const POSITION_LABELS = [
  '1ª · Confiante (Self+ / Others−)',
  '2ª · Flexível (Self+ / Others+)',
  '3ª · Sensível (Self− / Others−)',
  '4ª · Despreocupada (Self− / Others+)',
];

export const POSITION_SHORT = ['confiante', 'flexível', 'sensível', 'despreocupada'];

/** Como cada aspecto se comporta em cada posição. */
export const POSITION_TEXT: Record<ApAspect, [string, string, string, string]> = {
  V: [
    'Decide com segurança e não precisa de aprovação; não vive disputas de poder como ameaça. Pode decidir só pelo próprio lado e negociar pouco.',
    'Tem vontade firme, mas gosta de negociar e construir decisões junto. Lidera com participação e respeita a vontade alheia.',
    'Duvida da legitimidade dos próprios desejos. Pode hesitar e ceder, ou compensar com controle e rigidez; disputas de poder pesam muito.',
    'Não faz questão de decidir nem de liderar. Segue com tranquilidade a vontade dos outros e raramente briga por controle.',
  ],
  L: [
    'Chega a conclusões próprias e as expressa com convicção. Debater por esporte cansa; prefere dar o veredito e encerrar.',
    'Gosta de pensar junto, debater e rever opiniões. Trata a conversa como uma oficina de ideias.',
    'Duvida do próprio raciocínio e teme parecer ignorante. Numa discussão, pode fugir ou partir para o ataque.',
    'Não se importa muito com teorias e debates; aceita explicações de quem entende e pega o essencial.',
  ],
  E: [
    'Expressa emoções com intensidade e convicção, sem pedir licença. Sabe o que sente e não precisa de validação.',
    'Compartilha sentimentos com naturalidade e gosta da troca emocional; acolhe e aceita acolhimento.',
    'Sente muito, mas desconfia das próprias emoções e tem receio de expô-las; críticas emocionais ferem fundo.',
    'Emoções não ocupam muito espaço: tem calma, evita drama e entra sem esforço no clima dos outros.',
  ],
  F: [
    'Lida com o mundo material com segurança e do próprio jeito: sabe do que o corpo precisa e administra bem os recursos.',
    'Cuida bem do corpo e dos recursos e gosta de trocar experiências e dicas sobre isso.',
    'O mundo material preocupa: com dinheiro, corpo ou aparência, parece que ainda falta algo.',
    'Não dá muita importância a conforto, aparência ou bens; vive com pouco e aceita o que vier.',
  ],
};

const ASPECTS: ApAspect[] = ['V', 'L', 'E', 'F'];

export const AP_TYPE_CODES: string[] = permutations(ASPECTS).map((p) => p.join(''));

/** Nome descritivo gerado a partir das posições (1ª e 3ª são as mais marcantes). */
export function apTypeTitle(code: string): string {
  const a = code.split('') as ApAspect[];
  return `${ASPECT_NAMES[a[0]]} confiante, ${ASPECT_NAMES[a[2]]} sensível`;
}

const SINAIS_NOTA = 'Os autores descrevem o traço; as cenas são exemplos nossos.';

/** Fontes de cada divergência que não são o par padrão (retratos do Best Socionics e posições do site de fãs). */
const VONTADE_NAS_OUTRAS = ['best-socionics-psicosofia', 'psychosophy-library-vontade'];
const DIVERGENCIA_FONTES: Record<string, string[]> = {
  VLFE: VONTADE_NAS_OUTRAS,
  VLEF: ['best-socionics-psicosofia', 'best-socionics-posicoes'],
  VFLE: ['best-socionics-psicosofia', 'best-socionics-posicoes', 'psychosophy-library'],
  VFEL: VONTADE_NAS_OUTRAS,
  VELF: ['best-socionics-psicosofia', 'psychosophy-library-diferencas'],
  VEFL: VONTADE_NAS_OUTRAS,
  LVEF: VONTADE_NAS_OUTRAS,
  LVFE: VONTADE_NAS_OUTRAS,
  LEVF: VONTADE_NAS_OUTRAS,
  LEFV: VONTADE_NAS_OUTRAS,
  LFVE: ['best-socionics-psicosofia', 'psychosophy-library'],
  LFEV: ['best-socionics-posicoes', 'psychosophy-library-crise'],
  EVLF: VONTADE_NAS_OUTRAS,
  EVFL: ['best-socionics-psicosofia', 'best-socionics-posicoes'],
  ELVF: ['best-socionics-psicosofia', 'psychosophy-library'],
  ELFV: VONTADE_NAS_OUTRAS,
  EFVL: VONTADE_NAS_OUTRAS,
  EFLV: ['best-socionics-psicosofia', 'psychosophy-library'],
  FVLE: ['best-socionics-psicosofia', 'psychosophy-library-diferencas'],
  FVEL: VONTADE_NAS_OUTRAS,
  FLVE: ['best-socionics-psicosofia', 'psychosophy-library'],
  FLEV: VONTADE_NAS_OUTRAS,
  FEVL: VONTADE_NAS_OUTRAS,
  FELV: ['best-socionics-psicosofia', 'psychosophy-library'],
};

const AREA_DIVERGENCIA_FONTES: Record<ApAspect, string[]> = {
  V: ['best-socionics-psicosofia', 'best-socionics-posicoes', 'psychosophy-library-vontade', 'psychosophy-library-crise'],
  L: ['best-socionics-posicoes', 'psychosophy-library'],
  E: ['psychosophy-library-diferencas'],
  F: ['psychosophy-library-diferencas'],
};

/** Numa fase difícil: o que a 1ª posição mantém de pé e o que a 4ª larga. */
const EM_CRISE: Record<ApAspect, { firme: string; larga: string }> = {
  V: { firme: 'a determinação continua de pé', larga: 'a vontade própria some, à espera de alguém que decida' },
  L: { firme: 'o raciocínio continua de pé', larga: 'qualquer explicação serve' },
  E: { firme: 'a emoção fala mais alto', larga: 'a emoção desliga, e sobra calma' },
  F: { firme: 'cuidar do corpo traz de volta ao eixo', larga: 'comida, sono e conforto são esquecidos' },
};

/** A mesma tranquilidade por motivos diferentes: a 2ª posição gosta da troca; a 4ª se adapta. */
const A_VONTADE: Record<ApAspect, { troca: string; adapta: string }> = {
  V: { troca: 'a pessoa se interessa pelo que os outros querem', adapta: 'aceita o plano que vier' },
  L: { troca: 'a pessoa puxa debate e quer ouvir outro ponto de vista', adapta: 'aceita a explicação de quem entende' },
  E: { troca: 'a pessoa mexe com o clima e quer ver a reação', adapta: 'entra no humor de quem está perto' },
  F: { troca: 'a pessoa oferece cuidado, comida e conforto', adapta: 'se adapta à casa e ao gosto dos outros' },
};

/** Tipos que se parecem por fora: 1ª com 4ª (Best Socionics) e 2ª com 4ª (site de fãs). */
function confusions(code: string): { code: string; text: string }[] {
  const [a, b, c, d] = code.split('') as ApAspect[];
  const first = d + b + c + a;
  const second = a + d + c + b;
  return [
    {
      code: first,
      text: `${first}: troca ${ASPECT_NAMES[a]} e ${ASPECT_NAMES[d]} de lugar. A 1ª e a 4ª posição se parecem, porque em nenhuma a pessoa gosta de se alongar no assunto. A diferença aparece numa fase difícil. No ${code}, ${EM_CRISE[a].firme}, e ${EM_CRISE[d].larga}. No ${first}, ${EM_CRISE[d].firme}, e ${EM_CRISE[a].larga}.`,
    },
    {
      code: second,
      text: `${second}: troca ${ASPECT_NAMES[b]} e ${ASPECT_NAMES[d]} de lugar. Na 2ª e na 4ª posição a pessoa fica à vontade e não se ofende fácil, mas por motivos diferentes: na 2ª, confia em si; na 4ª, dá pouca importância. No ${code}, na ${ASPECT_NAMES[b]}, ${A_VONTADE[b].troca}; na ${ASPECT_NAMES[d]}, ${A_VONTADE[d].adapta}. No ${second}, é o contrário.`,
    },
  ];
}

const ASPECT_FICHAS: Ficha[] = ASPECTS.map((a) => {
  const area = AREAS_PSICOSOFIA[a];
  return {
    slug: `ap-aspecto-${a.toLowerCase()}`,
    system: 'ap',
    code: a,
    title: `Aspecto ${ASPECT_NAMES[a]}`,
    tagline: `Psicosofia · ${ASPECT_SCOPE[a]}`,
    summary: `Na Psicosofia, ${ASPECT_NAMES[a]} reúne ${ASPECT_SCOPE[a]}. A posição desse aspecto (1ª a 4ª) diz como você lida com ele.`,
    facts: [{ label: 'Abrange', value: ASPECT_SCOPE[a] }],
    sections: [
      {
        heading: 'O que entra aqui',
        paragraphs: [`${area.reune} A teoria chama cada área de aspecto.`],
        fontes: ['best-socionics-psicosofia', 'psychosophy-library'],
      },
      {
        heading: 'As quatro posições',
        bullets: POSITION_TEXT[a].map((t, i) => `${POSITION_LABELS[i]}: ${t}`),
        fontes: ['best-socionics-posicoes', 'psychosophy-library'],
      },
      {
        heading: 'Sinais de cada posição',
        paragraphs: [SINAIS_NOTA],
        bullets: area.sinais.map((t, i) => `${i + 1}ª (${POSITION_SHORT[i]}): ${t}`),
        fontes: ['best-socionics-posicoes', 'psychosophy-library'],
        deducao: true,
      },
      { heading: 'Onde os autores discordam', paragraphs: area.divergencia, fontes: AREA_DIVERGENCIA_FONTES[a] },
      {
        heading: 'Leia com cautela',
        paragraphs: [
          'A Psicosofia foi criada por Alexander Afanasyev, inspirado na Sociônica; a primeira edição de Sintaxe do amor saiu em 1993, segundo fontes da comunidade. A Attitudinal Psyche é outro sistema: Rob Zeke Collopy a montou depois, a partir da Psicosofia. Os apelidos das posições (confiante, flexível, sensível, despreocupada) e as marcas Self e Others vêm dela.',
          'Encontramos um estudo, com 252 pessoas, e ele só trata da Lógica (Zvonareva, 2026). Não achamos nenhum que teste se as quatro áreas formam mesmo uma ordem. Serve como vocabulário para pensar em confiança e pontos sensíveis, não como medida.',
        ],
        fontes: ['zvonareva-2026', 'afanasyev-1993', 'psychosophy-library-diferencas'],
      },
    ],
    related: AP_TYPE_CODES.filter((c) => c[0] === a).map((c) => `ap-${c.toLowerCase()}`),
  };
});

const TYPE_FICHAS: Ficha[] = AP_TYPE_CODES.map((code) => {
  const a = code.split('') as ApAspect[];
  const t = TIPOS_PSICOSOFIA[code];
  const confused = confusions(code);
  return {
    slug: `ap-${code.toLowerCase()}`,
    system: 'ap',
    code,
    title: apTypeTitle(code),
    tagline: a.map((x, i) => `${i + 1}ª ${x}`).join(' · '),
    summary: `${POSITION_TEXT[a[0]][0].split('.')[0]} (1ª ${ASPECT_NAMES[a[0]]}). ${POSITION_TEXT[a[2]][2].split('.')[0]} (3ª ${ASPECT_NAMES[a[2]]}).`,
    facts: a.map((x, i) => ({ label: POSITION_LABELS[i], value: ASPECT_NAMES[x] })),
    sections: [
      { heading: 'Retrato', paragraphs: t.retrato, fontes: ['best-socionics-psicosofia'] },
      {
        heading: 'Sinais no dia a dia',
        paragraphs: [SINAIS_NOTA],
        bullets: t.sinais,
        fontes: ['best-socionics-psicosofia', 'best-socionics-posicoes'],
        deducao: true,
      },
      {
        heading: 'As duas áreas firmes',
        paragraphs: [t.firmes],
        fontes: ['best-socionics-psicosofia', 'psychosophy-library'],
      },
      {
        heading: 'O ponto sensível',
        paragraphs: [t.sensivel],
        fontes: ['best-socionics-psicosofia', 'best-socionics-posicoes'],
      },
      {
        heading: 'Com quem costuma ser confundido',
        bullets: confused.map((x) => x.text),
        fontes: ['best-socionics-posicoes', 'psychosophy-library'],
        deducao: true,
      },
      { heading: 'Onde os autores discordam', paragraphs: [t.divergencia], fontes: DIVERGENCIA_FONTES[code] },
      {
        heading: 'Posição por posição',
        bullets: a.map((x, i) => `${i + 1}ª ${ASPECT_NAMES[x]} (${POSITION_SHORT[i]}): ${POSITION_TEXT[x][i]}`),
        fontes: ['best-socionics-posicoes', 'psychosophy-library'],
      },
      {
        heading: 'Como ler',
        paragraphs: [
          'Nas duas primeiras posições a pessoa confia em si; nas duas últimas, menos. A 1ª e a 3ª olham para o próprio lado; a 2ª e a 4ª, para o dos outros. A Attitudinal Psyche resume isso com as marcas Self e Others: Self+ é confiança em si, e Others+ é abertura aos outros.',
          'A ordem mostra a importância que cada área tem para a pessoa, e não a habilidade dela. A 3ª posição costuma dizer mais, porque é onde a pessoa se defende.',
        ],
        fontes: ['best-socionics-posicoes', 'psychosophy-library', 'psychosophy-library-diferencas'],
      },
      {
        heading: 'Leia com cautela',
        paragraphs: [
          'Encontramos um estudo sobre a Psicosofia, e ele só trata da Lógica (Zvonareva, 2026). Não achamos nenhum que teste os 24 tipos. Use esta descrição como hipótese para pensar sobre você, não como resultado de uma medida.',
        ],
        fontes: ['zvonareva-2026'],
      },
    ],
    related: [
      `ap-aspecto-${a[0].toLowerCase()}`,
      `ap-aspecto-${a[2].toLowerCase()}`,
      ...confused.map((x) => `ap-${x.code.toLowerCase()}`),
    ],
  };
});

export const AP_FICHAS: Ficha[] = [...ASPECT_FICHAS, ...TYPE_FICHAS];
