import { permutations } from '../../scoring/stats';
import type { ApAspect, Ficha } from '../../types';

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
    'Decide com segurança e não precisa de aprovação; não vive disputas de poder como ameaça. Pode ser unilateral e pouco aberto a negociar.',
    'Tem vontade firme, mas gosta de negociar e construir decisões junto. Lidera com participação e respeita a vontade alheia.',
    'Duvida da legitimidade dos próprios desejos. Pode hesitar e ceder, ou compensar com controle e rigidez; disputas de poder pesam muito.',
    'Não faz questão de decidir nem de liderar. Segue com tranquilidade a vontade dos outros e raramente briga por controle.',
  ],
  L: [
    'Chega a conclusões próprias e as expressa com convicção. Debater por esporte cansa; prefere dar o veredito e encerrar.',
    'Gosta de pensar junto, debater e rever opiniões. Trata a conversa como uma oficina de ideias.',
    'Sente-se inseguro com o próprio raciocínio, teme parecer ignorante e evita — ou ataca — em discussões intelectuais.',
    'Não se importa muito com teorias e debates; aceita explicações de quem entende e pega o essencial.',
  ],
  E: [
    'Expressa emoções com intensidade e convicção, sem pedir licença. Sabe o que sente e não precisa de validação.',
    'Compartilha sentimentos com naturalidade e gosta da troca emocional; acolhe e é acolhido.',
    'Sente muito, mas desconfia das próprias emoções e tem receio de expô-las; críticas emocionais ferem fundo.',
    'Emoções não ocupam muito espaço: é calmo, sem drama, e aceita sem esforço o tom emocional dos outros.',
  ],
  F: [
    'Lida com o mundo material com segurança e do próprio jeito: sabe do que o corpo precisa e administra bem os recursos.',
    'Cuida bem do corpo e dos recursos e gosta de trocar experiências e dicas sobre isso.',
    'O mundo material é fonte de ansiedade: dinheiro, corpo ou aparência nunca parecem bons o bastante.',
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

const ASPECT_FICHAS: Ficha[] = ASPECTS.map((a) => ({
  slug: `ap-aspecto-${a.toLowerCase()}`,
  system: 'ap',
  code: a,
  title: `Aspecto ${ASPECT_NAMES[a]}`,
  tagline: `Psicosofia · ${ASPECT_SCOPE[a]}`,
  summary: `Na Psicosofia, ${ASPECT_NAMES[a]} reúne ${ASPECT_SCOPE[a]}. A posição desse aspecto (1ª a 4ª) diz como você lida com ele.`,
  facts: [{ label: 'Abrange', value: ASPECT_SCOPE[a] }],
  sections: [
    {
      heading: 'As quatro posições',
      bullets: POSITION_TEXT[a].map((t, i) => `${POSITION_LABELS[i]}: ${t}`),
    },
    {
      heading: 'Leia com cautela',
      paragraphs: [
        'A Psicosofia (Attitudinal Psyche) foi criada por Alexander Afanasyev, inspirado na Sociônica; a primeira edição de Sintaxe do amor saiu em 1993, segundo fontes da comunidade. Não encontramos nenhum estudo empírico publicado sobre o modelo: é o sistema mais recente do site e o que tem menos literatura. Serve como vocabulário para pensar em autoconfiança e vulnerabilidades, não como medida.',
      ],
    },
  ],
  related: AP_TYPE_CODES.filter((c) => c[0] === a).map((c) => `ap-${c.toLowerCase()}`),
}));

const TYPE_FICHAS: Ficha[] = AP_TYPE_CODES.map((code) => {
  const a = code.split('') as ApAspect[];
  return {
    slug: `ap-${code.toLowerCase()}`,
    system: 'ap',
    code,
    title: apTypeTitle(code),
    tagline: a.map((x, i) => `${i + 1}ª ${x}`).join(' · '),
    summary: `${POSITION_TEXT[a[0]][0].split('.')[0]} (1ª ${ASPECT_NAMES[a[0]]}). ${POSITION_TEXT[a[2]][2].split('.')[0]} (3ª ${ASPECT_NAMES[a[2]]}).`,
    facts: a.map((x, i) => ({ label: POSITION_LABELS[i], value: ASPECT_NAMES[x] })),
    sections: [
      {
        heading: 'Posição por posição',
        bullets: a.map((x, i) => `${i + 1}ª ${ASPECT_NAMES[x]} (${POSITION_SHORT[i]}): ${POSITION_TEXT[x][i]}`),
      },
      {
        heading: 'Como ler',
        paragraphs: [
          'As duas primeiras posições são “fortes” (Self+): ali a pessoa confia em si. As duas últimas são “fracas” (Self−). A 1ª e a 3ª são “unilaterais” (Others−: a opinião alheia importa pouco ou incomoda); a 2ª e a 4ª são abertas aos outros (Others+). Na prática, a 3ª posição costuma ser a mais reveladora, porque é onde a pessoa se defende.',
        ],
      },
      {
        heading: 'Leia com cautela',
        paragraphs: [
          'A Psicosofia não tem estudos empíricos publicados. Use esta descrição como hipótese para reflexão, não como resultado de uma medida.',
        ],
      },
    ],
    related: [`ap-aspecto-${a[0].toLowerCase()}`, `ap-aspecto-${a[2].toLowerCase()}`],
  };
});

export const AP_FICHAS: Ficha[] = [...ASPECT_FICHAS, ...TYPE_FICHAS];
