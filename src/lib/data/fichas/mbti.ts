import { functionStack, SOCIONICS_BY_MBTI } from '../../mbti';
import type { Ficha } from '../../types';

interface TypeEntry {
  code: string;
  title: string;
  tagline: string;
  summary: string;
  how: string;
  stress: string;
  strengths: string[];
  watch: string[];
  confused: { with: string; how: string }[];
}

const TYPES: TypeEntry[] = [
  {
    code: 'INTJ',
    title: 'O Estrategista Silencioso',
    tagline: 'Visão de longo prazo e planos enxutos',
    summary: 'Enxerga para onde as coisas estão indo e monta um plano para chegar lá com o mínimo de desperdício.',
    how: 'Costuma pensar em sistemas e em consequências de longo prazo. Junta sinais soltos até formar uma conclusão (Ni) e depois cobra critérios objetivos para executá-la (Te). Prefere poucos projetos bem pensados a muitas apostas rasas e perde a paciência com reuniões que não decidem nada.',
    stress: 'Sob pressão prolongada, a função inferior (Se) pode aparecer como excesso de estímulos — comer, comprar ou maratonar sem medida — ou como foco obsessivo em detalhes físicos que normalmente ignora.',
    strengths: ['Planejamento de longo prazo', 'Independência intelectual', 'Capacidade de cortar o supérfluo'],
    watch: ['Pode subestimar o lado emocional das decisões', 'Tende a comunicar só a conclusão, sem o caminho', 'Pode parecer frio quando está apenas concentrado'],
    confused: [
      { with: 'INTP', how: 'O INTP explora hipóteses pelo prazer de entender (Ti–Ne); o INTJ converge para uma visão e quer executá-la (Ni–Te).' },
      { with: 'INFJ', how: 'Os dois têm Ni dominante; o INTJ decide por critérios objetivos (Te), o INFJ pelo impacto nas pessoas (Fe).' },
    ],
  },
  {
    code: 'INTP',
    title: 'O Analista de Princípios',
    tagline: 'Precisão lógica e curiosidade sem pressa',
    summary: 'Desmonta ideias até achar o princípio que as sustenta e só aceita uma regra depois de entender o porquê.',
    how: 'Constrói por dentro um mapa lógico coerente (Ti) e o alimenta com associações e possibilidades (Ne). Gosta de definições exatas, detecta contradições rápido e pode passar horas refinando um modelo que ninguém pediu. Para ele, autoridade não substitui argumento.',
    stress: 'Sob estresse, a função inferior (Fe) pode surgir como hipersensibilidade a críticas, sensação de não ser querido ou explosões emocionais que surpreendem até a própria pessoa.',
    strengths: ['Análise rigorosa', 'Originalidade conceitual', 'Honestidade intelectual'],
    watch: ['Pode adiar a execução indefinidamente', 'Tende a ignorar convenções sociais úteis', 'Pode soar condescendente ao corrigir os outros'],
    confused: [
      { with: 'INTJ', how: 'O INTJ converge para uma visão e um plano (Ni–Te); o INTP mantém o modelo aberto para revisão (Ti–Ne).' },
      { with: 'ENTP', how: 'Os dois usam Ti e Ne; no ENTP a exploração externa vem primeiro e a conversa é o laboratório, no INTP a análise interna vem primeiro.' },
    ],
  },
  {
    code: 'ENTJ',
    title: 'O Organizador de Rumo',
    tagline: 'Direção estratégica e execução objetiva',
    summary: 'Organiza pessoas e recursos em torno de uma meta e assume o comando quando o grupo hesita.',
    how: 'Lidera com critérios objetivos e foco em resultado (Te), guiado por uma visão de onde quer chegar (Ni). Enxerga gargalos rápido, gosta de decisões claras e costuma se sentir em casa em ambientes competitivos ou que precisam de estrutura.',
    stress: 'Sob pressão extrema, a função inferior (Fi) pode emergir como mágoa intensa e silenciosa, sensação de não ser valorizado ou dúvida sobre o próprio valor.',
    strengths: ['Tomada de decisão', 'Visão estratégica', 'Capacidade de mobilizar'],
    watch: ['Pode atropelar o ritmo e os sentimentos dos outros', 'Tende a confundir eficiência com valor', 'Impaciência com quem pensa diferente'],
    confused: [
      { with: 'ESTJ', how: 'Os dois têm Te dominante; o ESTJ se apoia na experiência e em procedimentos (Si), o ENTJ em visão e projeção (Ni).' },
      { with: 'INTJ', how: 'O INTJ começa pela visão (Ni) e executa depois; o ENTJ começa pela organização externa (Te) e usa a visão como guia.' },
    ],
  },
  {
    code: 'ENTP',
    title: 'O Inventor Provocador',
    tagline: 'Testa ideias pelo atrito e pelo contraste',
    summary: 'Gera possibilidades em série e gosta de defender o lado contrário só para ver se o argumento aguenta.',
    how: 'Associa ideias rapidamente a partir de qualquer estímulo (Ne) e testa a coerência delas com análise lógica (Ti). Aprende discutindo, improvisando e conectando áreas distantes. Rotina fixa e regra sem justificativa costumam ser o seu maior tédio.',
    stress: 'Sob estresse, a função inferior (Si) pode aparecer como preocupação exagerada com o corpo e a saúde, ou como apego repentino a detalhes e rotinas.',
    strengths: ['Criatividade', 'Raciocínio rápido', 'Adaptabilidade'],
    watch: ['Pode começar muitas coisas e terminar poucas', 'O gosto pelo debate pode soar como ataque', 'Tende a subestimar a manutenção do que já existe'],
    confused: [
      { with: 'ENFP', how: 'Os dois têm Ne dominante; o ENTP decide pela coerência lógica (Ti), o ENFP pelos próprios valores (Fi).' },
      { with: 'INTP', how: 'O INTP analisa primeiro por dentro (Ti); o ENTP explora primeiro no mundo e nas conversas (Ne).' },
    ],
  },
  {
    code: 'INFJ',
    title: 'O Leitor de Entrelinhas',
    tagline: 'Intuição de padrões aplicada às pessoas',
    summary: 'Percebe o que não está sendo dito e tenta transformar tensões humanas em direção e sentido.',
    how: 'Combina a síntese intuitiva (Ni) com a leitura do clima e das necessidades do grupo (Fe). Costuma ter convicções fortes sobre o que é melhor para as pessoas e se dá bem em funções de aconselhamento, ensino ou criação. Precisa de tempo a sós para processar o que absorve.',
    stress: 'Sob estresse, a função inferior (Se) pode aparecer como excesso sensorial — comer, comprar, limpar compulsivamente — ou como desligamento total.',
    strengths: ['Empatia profunda', 'Visão de propósito', 'Escuta'],
    watch: ['Pode se sobrecarregar com problemas alheios', 'Tende a idealizar e depois se decepcionar', 'Pode cortar relações de forma abrupta'],
    confused: [
      { with: 'INFP', how: 'O INFP se orienta pelos próprios valores (Fi); o INFJ pela harmonia do grupo e por uma visão de futuro (Ni–Fe).' },
      { with: 'INTJ', how: 'Os dois têm Ni dominante; o INFJ avalia pelo impacto humano (Fe), o INTJ pela eficácia objetiva (Te).' },
    ],
  },
  {
    code: 'INFP',
    title: 'O Guardião de Valores',
    tagline: 'Ética íntima e imaginação simbólica',
    summary: 'Filtra o mundo por um código pessoal de valores e procura significado em quase tudo o que faz.',
    how: 'Avalia escolhas pelo alinhamento com o que considera autêntico e certo (Fi) e explora possibilidades e sentidos (Ne). Parece tranquilo por fora, mas pode ser inflexível quando algo fere sua consciência. Costuma se expressar melhor pela escrita, pela arte ou por gestos do que em discursos.',
    stress: 'Sob estresse, a função inferior (Te) pode surgir como crítica dura, mandonismo ou obsessão por produtividade e correção de detalhes.',
    strengths: ['Autenticidade', 'Criatividade', 'Compaixão'],
    watch: ['Pode levar críticas para o lado pessoal', 'Tende a adiar tarefas práticas', 'Pode idealizar pessoas e projetos'],
    confused: [
      { with: 'INFJ', how: 'O INFJ busca harmonia coletiva e uma visão de futuro (Ni–Fe); o INFP, fidelidade aos próprios valores (Fi–Ne).' },
      { with: 'ISFP', how: 'Os dois têm Fi dominante; o ISFP se expressa no concreto e no presente (Se), o INFP em ideias e possibilidades (Ne).' },
    ],
  },
  {
    code: 'ENFJ',
    title: 'O Mobilizador de Pessoas',
    tagline: 'Engajamento humano com senso de direção',
    summary: 'Percebe o potencial das pessoas e as alinha em torno de um propósito comum.',
    how: 'Sintoniza com o clima e as necessidades do grupo (Fe) e enxerga para onde as pessoas podem crescer (Ni). Comunica com calor, organiza encontros, media conflitos e costuma assumir a responsabilidade pelo bem-estar coletivo — às vezes mais do que deveria.',
    stress: 'Sob estresse, a função inferior (Ti) pode aparecer como críticas frias e repentinas, ou como obsessão em analisar o que há de errado em tudo.',
    strengths: ['Comunicação', 'Liderança inspiradora', 'Mediação'],
    watch: ['Pode negligenciar as próprias necessidades', 'Tende a querer resolver a vida dos outros', 'Dificuldade em aceitar críticas ao grupo'],
    confused: [
      { with: 'ESFJ', how: 'Os dois têm Fe dominante; o ESFJ se apoia em tradição e cuidado prático (Si), o ENFJ em visão e desenvolvimento (Ni).' },
      { with: 'ENFP', how: 'O ENFP explora possibilidades guiado por valores pessoais (Ne–Fi); o ENFJ organiza pessoas em torno de um rumo (Fe–Ni).' },
    ],
  },
  {
    code: 'ENFP',
    title: 'O Faiscador de Ideias',
    tagline: 'Conexões rápidas entre ideias, pessoas e valores',
    summary: 'Enxerga possibilidades em tudo e contagia os outros com entusiasmo — desde que o projeto faça sentido para ele.',
    how: 'Usa a intuição extrovertida (Ne) para ver ramificações a partir de qualquer estímulo e os valores pessoais (Fi) para escolher o que importa. Energiza conversas e equipes, mas costuma sofrer com rotinas mecânicas e tarefas sem significado.',
    stress: 'Sob estresse, a função inferior (Si) pode aparecer como fixação em sintomas físicos, apego a detalhes ou sensação de esgotamento.',
    strengths: ['Entusiasmo', 'Criatividade', 'Facilidade de conexão'],
    watch: ['Pode dispersar energia em muitas frentes', 'Tende a evitar conflitos práticos', 'Dificuldade com acompanhamento e rotina'],
    confused: [
      { with: 'ENTP', how: 'Os dois têm Ne dominante; o ENFP decide pelos próprios valores (Fi), o ENTP pela coerência lógica (Ti).' },
      { with: 'ENFJ', how: 'O ENFJ organiza pessoas em torno de um rumo (Fe–Ni); o ENFP abre caminhos e prefere manter opções (Ne–Fi).' },
    ],
  },
  {
    code: 'ISTJ',
    title: 'O Fiel ao Combinado',
    tagline: 'Memória factual e confiabilidade prática',
    summary: 'Compara o presente com o que já funcionou e cumpre o que promete, sem alarde.',
    how: 'Apoia-se num arquivo detalhado de experiências (Si) e em critérios objetivos para organizar o trabalho (Te). Valoriza palavra dada, precisão e previsibilidade. Costuma ser quem lembra os prazos, os procedimentos e os detalhes que todo mundo esqueceu.',
    stress: 'Sob estresse, a função inferior (Ne) pode surgir como catastrofização: imaginar cenários sombrios e improváveis em cadeia.',
    strengths: ['Responsabilidade', 'Atenção a detalhes', 'Constância'],
    watch: ['Pode resistir a mudanças necessárias', 'Tende a exigir dos outros o próprio padrão', 'Dificuldade em expressar afeto com palavras'],
    confused: [
      { with: 'ISFJ', how: 'Os dois têm Si dominante; o ISTJ organiza por critério objetivo (Te), o ISFJ pelo cuidado com as pessoas (Fe).' },
      { with: 'ESTJ', how: 'O ESTJ lidera pela organização externa (Te primeiro); o ISTJ parte da experiência acumulada (Si primeiro).' },
    ],
  },
  {
    code: 'ISFJ',
    title: 'O Cuidador Atento',
    tagline: 'Cuidado concreto com os detalhes que sustentam os outros',
    summary: 'Lembra das preferências das pessoas próximas e transforma afeto em gestos práticos e constantes.',
    how: 'Une memória detalhada (Si) com atenção genuína ao bem-estar alheio (Fe). Costuma ser leal, discreto e muito confiável, preferindo ajudar nos bastidores. Valoriza tradições e rituais que dão estabilidade à família ou ao grupo.',
    stress: 'Sob estresse, a função inferior (Ne) pode aparecer como medo de tudo o que pode dar errado e dificuldade em enxergar saídas.',
    strengths: ['Lealdade', 'Cuidado prático', 'Memória para pessoas'],
    watch: ['Pode dizer sim quando queria dizer não', 'Tende a guardar mágoas sem falar', 'Resistência a mudanças bruscas'],
    confused: [
      { with: 'ISTJ', how: 'Os dois têm Si dominante; o ISFJ decide pensando nas pessoas (Fe), o ISTJ por critério objetivo (Te).' },
      { with: 'ESFJ', how: 'O ESFJ cuida organizando o grupo de forma ativa (Fe primeiro); o ISFJ cuida a partir da memória e da rotina (Si primeiro).' },
    ],
  },
  {
    code: 'ESTJ',
    title: 'O Gestor Pragmático',
    tagline: 'Ordem, critério claro e execução firme',
    summary: 'Gosta de regras explícitas, papéis definidos e resultados visíveis — e não tolera ambiguidade que vira desculpa.',
    how: 'Lidera com critérios objetivos (Te) apoiado em experiência concreta acumulada (Si). Costuma organizar, cobrar e entregar. Respeita hierarquia quando ela funciona e é direto ao apontar o que está fora do lugar.',
    stress: 'Sob estresse, a função inferior (Fi) pode surgir como sensação de não ser reconhecido, mágoa intensa ou explosões emocionais.',
    strengths: ['Organização', 'Confiabilidade', 'Objetividade'],
    watch: ['Pode ser rígido com métodos', 'Tende a julgar rápido', 'Pode tratar sentimentos como irrelevantes'],
    confused: [
      { with: 'ENTJ', how: 'Os dois têm Te dominante; o ENTJ é guiado por uma visão de futuro (Ni), o ESTJ por experiência e procedimento (Si).' },
      { with: 'ISTJ', how: 'O ISTJ parte da experiência acumulada (Si primeiro); o ESTJ parte da organização do ambiente (Te primeiro).' },
    ],
  },
  {
    code: 'ESFJ',
    title: 'O Anfitrião do Grupo',
    tagline: 'Coesão social, hospitalidade e cuidado prático',
    summary: 'Cuida para que ninguém fique de fora e valoriza códigos claros de convivência.',
    how: 'Combina leitura ativa do clima social (Fe) com senso prático de tradição e conforto (Si). Organiza encontros, lembra datas, resolve a logística e mantém o grupo unido. Sente-se bem quando as pessoas ao redor estão bem.',
    stress: 'Sob estresse, a função inferior (Ti) pode aparecer como críticas duras e lógicas que destoam do jeito habitual, ou como sensação de incompetência.',
    strengths: ['Hospitalidade', 'Organização social', 'Generosidade'],
    watch: ['Pode depender demais de aprovação', 'Tende a evitar conflitos necessários', 'Pode julgar quem foge das normas'],
    confused: [
      { with: 'ENFJ', how: 'Os dois têm Fe dominante; o ENFJ pensa em desenvolvimento e visão (Ni), o ESFJ em tradição e cuidado concreto (Si).' },
      { with: 'ISFJ', how: 'O ISFJ cuida a partir da memória e da rotina (Si primeiro); o ESFJ organiza o grupo de forma ativa (Fe primeiro).' },
    ],
  },
  {
    code: 'ISTP',
    title: 'O Solucionador Prático',
    tagline: 'Análise fria na crise e domínio da realidade física',
    summary: 'Prefere testar como a coisa funciona com as mãos a discutir teoria, e mantém o sangue-frio sob pressão.',
    how: 'Junta análise lógica enxuta (Ti) com leitura imediata do ambiente físico (Se). Gosta de desmontar problemas, entender mecanismos e agir com eficiência. Fala pouco quando não há o que dizer e valoriza muito a própria autonomia.',
    stress: 'Sob estresse, a função inferior (Fe) pode surgir como sensibilidade inesperada à opinião alheia ou explosões emocionais.',
    strengths: ['Calma sob pressão', 'Habilidade prática', 'Pensamento independente'],
    watch: ['Pode parecer distante', 'Tende a evitar compromissos longos', 'Pode ignorar o impacto emocional das decisões'],
    confused: [
      { with: 'INTP', how: 'Os dois têm Ti dominante; o ISTP aplica a lógica ao concreto (Se), o INTP a ideias e possibilidades (Ne).' },
      { with: 'ESTP', how: 'O ESTP age primeiro e analisa depois (Se–Ti); o ISTP analisa primeiro e age com precisão (Ti–Se).' },
    ],
  },
  {
    code: 'ISFP',
    title: 'O Artesão Sensível',
    tagline: 'Valores íntimos expressos em gesto e matéria',
    summary: 'Expressa quem é muito mais pelo que cria, veste e faz do que por longos discursos.',
    how: 'Une valores internos intensos (Fi) à percepção viva de textura, som, cor e momento presente (Se). Costuma ser gentil, observador e reservado, com um gosto estético apurado. Prefere liberdade para fazer as coisas do seu jeito.',
    stress: 'Sob estresse, a função inferior (Te) pode aparecer como críticas ríspidas, busca de controle ou cobrança excessiva de eficiência.',
    strengths: ['Sensibilidade estética', 'Autenticidade', 'Gentileza'],
    watch: ['Pode evitar conflitos até explodir', 'Tende a adiar o planejamento', 'Pode se subestimar'],
    confused: [
      { with: 'INFP', how: 'Os dois têm Fi dominante; o INFP vive mais em ideias e possibilidades (Ne), o ISFP no concreto e no presente (Se).' },
      { with: 'ISFJ', how: 'O ISFJ se apoia em rotina e memória (Si–Fe); o ISFP em valores pessoais e na experiência do presente (Fi–Se).' },
    ],
  },
  {
    code: 'ESTP',
    title: 'O Tático do Momento',
    tagline: 'Leitura instantânea do terreno e ação sem rodeio',
    summary: 'Percebe oportunidades reais no instante em que aparecem e ajusta a rota em movimento.',
    how: 'Usa a sensação extrovertida (Se) para captar o que acontece agora e a análise lógica (Ti) para calcular riscos na hora. Aprende fazendo, negociando e testando limites. Costuma ser direto, enérgico e bom em crises.',
    stress: 'Sob estresse, a função inferior (Ni) pode surgir como pressentimentos sombrios e certeza de que algo ruim vai acontecer.',
    strengths: ['Ação rápida', 'Pragmatismo', 'Carisma'],
    watch: ['Pode agir antes de medir consequências', 'Tende a se entediar com planejamento', 'Pode ser impaciente com teorias'],
    confused: [
      { with: 'ESFP', how: 'Os dois têm Se dominante; o ESTP decide pela lógica do momento (Ti), o ESFP pelos próprios valores (Fi).' },
      { with: 'ISTP', how: 'O ISTP analisa antes e age com precisão (Ti–Se); o ESTP age antes e ajusta no caminho (Se–Ti).' },
    ],
  },
  {
    code: 'ESFP',
    title: 'O Animador do Presente',
    tagline: 'Presença vibrante e conexão direta com o que está vivo',
    summary: 'Traz energia para ambientes travados e percebe o que o grupo precisa agora.',
    how: 'Combina imersão total no presente (Se) com valores pessoais genuínos (Fi). Gosta de experiências, de gente e de movimento. Aprende pela prática e costuma ser generoso, espontâneo e atento ao conforto dos outros.',
    stress: 'Sob estresse, a função inferior (Ni) pode aparecer como interpretações sombrias do futuro e sensação de falta de sentido.',
    strengths: ['Espontaneidade', 'Calor humano', 'Senso prático'],
    watch: ['Pode evitar planejamento de longo prazo', 'Tende a fugir de conversas difíceis', 'Pode se dispersar com estímulos'],
    confused: [
      { with: 'ESTP', how: 'Os dois têm Se dominante; o ESFP decide pelos próprios valores (Fi), o ESTP pela lógica do momento (Ti).' },
      { with: 'ENFP', how: 'O ENFP se empolga com possibilidades e ideias (Ne); o ESFP com experiências concretas do presente (Se).' },
    ],
  },
];

const TEMPERAMENT: Record<string, string> = {
  NT: 'NT · Racionais (Keirsey)',
  NF: 'NF · Idealistas (Keirsey)',
  SJ: 'SJ · Guardiões (Keirsey)',
  SP: 'SP · Artesãos (Keirsey)',
};

function temperamentOf(code: string): string {
  if (code[1] === 'N') return TEMPERAMENT[code[2] === 'T' ? 'NT' : 'NF'];
  return TEMPERAMENT[code[3] === 'J' ? 'SJ' : 'SP'];
}

export const MBTI_TYPE_CODES = TYPES.map((t) => t.code);

export const MBTI_FICHAS: Ficha[] = TYPES.map((t) => {
  const stack = functionStack(t.code);
  const socio = SOCIONICS_BY_MBTI[t.code];
  return {
    slug: `mbti-${t.code.toLowerCase()}`,
    system: 'mbti',
    code: t.code,
    title: t.title,
    tagline: t.tagline,
    summary: t.summary,
    facts: [
      { label: 'Funções (modelo Grant/Beebe)', value: stack.join(' · ') },
      { label: 'Dominante / auxiliar', value: `${stack[0]} / ${stack[1]}` },
      { label: 'Temperamento', value: temperamentOf(t.code) },
      { label: 'Equivalente na Sociônica', value: `${socio} (pelas funções)` },
    ],
    sections: [
      { heading: 'Como costuma funcionar', paragraphs: [t.how] },
      { heading: 'Sob estresse', paragraphs: [t.stress] },
      { heading: 'Pontos fortes', bullets: t.strengths },
      { heading: 'Pontos de atenção', bullets: t.watch },
      {
        heading: 'Costuma ser confundido com',
        bullets: t.confused.map((c) => `${c.with}: ${c.how}`),
      },
      {
        heading: 'Leia com cautela',
        paragraphs: [
          'Tipos descrevem preferências, não habilidades nem destino. As quatro escalas do MBTI têm confiabilidade aceitável (Capraro & Capraro, 2002) e se relacionam com quatro fatores do Big Five (McCrae & Costa, 1989). Mas as preferências variam de forma contínua, sem formar dois grupos separados (Arnau et al., 2003; Bess & Harvey, 2002): muita gente fica perto do meio em algum eixo, e quem está perto do meio pode mudar de tipo ao refazer o teste (Pittenger, 2005).',
        ],
      },
    ],
    related: [
      `funcao-${stack[0].toLowerCase()}`,
      `funcao-${stack[1].toLowerCase()}`,
      `socionics-${socio.toLowerCase()}`,
      ...t.confused.map((c) => `mbti-${c.with.toLowerCase()}`),
    ],
  };
});

// ---------------------------------------------------------------- Funções cognitivas

interface FunctionEntry {
  code: string;
  title: string;
  tagline: string;
  summary: string;
  how: string;
  mature: string;
  weak: string;
}

const FUNCTIONS: FunctionEntry[] = [
  {
    code: 'Ni',
    title: 'Intuição Introvertida',
    tagline: 'Síntese e convergência',
    summary: 'Reduz muita informação dispersa a um único fio condutor ou tendência central.',
    how: 'Trabalha em segundo plano, juntando sinais soltos até que uma conclusão pareça surgir pronta. Em vez de abrir dez hipóteses, poda o que é secundário até sobrar uma tendência central.',
    mature: 'Antecipa desdobramentos e enxerga o significado por trás dos fatos.',
    weak: 'Quando é a função inferior, costuma surgir sob estresse como pressentimentos sombrios e certeza de que tudo vai dar errado.',
  },
  {
    code: 'Ne',
    title: 'Intuição Extrovertida',
    tagline: 'Expansão e ramificação',
    summary: 'Uma frase, um objeto ou uma restrição acendem uma árvore inteira de possibilidades.',
    how: 'Opera por associação a partir do mundo externo e raramente aceita a primeira interpretação como a única. Busca novidade conceitual e conexões entre áreas distantes.',
    mature: 'Gera alternativas criativas e enxerga potencial onde os outros veem limites.',
    weak: 'Quando é a função inferior, aparece sob estresse como catastrofização: imaginar cenários negativos em cadeia.',
  },
  {
    code: 'Si',
    title: 'Sensação Introvertida',
    tagline: 'Arquivo vivido e estabilidade',
    summary: 'Compara o presente com um registro detalhado do que já deu certo ou errado antes.',
    how: 'Registra impressões concretas com riqueza de detalhes e dá atenção fina a sinais do corpo, hábitos e consistência. Valoriza o que é conhecido e confiável.',
    mature: 'Garante estabilidade, memória e cuidado com o que já funciona.',
    weak: 'Quando é a função inferior, aparece sob estresse como preocupação com sintomas físicos ou apego súbito a detalhes e rotinas.',
  },
  {
    code: 'Se',
    title: 'Sensação Extrovertida',
    tagline: 'Impacto imediato e leitura do agora',
    summary: 'Capta o ambiente sem filtro teórico: movimento, cor, espaço, expressão e oportunidade.',
    how: 'Responde rápido ao que está acontecendo de fato, na frente dos olhos, sem esperar análise infinita. Gosta de experiência direta e de agir no mundo físico.',
    mature: 'Age com precisão no presente e aproveita oportunidades reais.',
    weak: 'Quando é a função inferior, aparece sob estresse como excesso sensorial — comer, comprar, maratonar — ou foco obsessivo em detalhes físicos.',
  },
  {
    code: 'Ti',
    title: 'Pensamento Introvertido',
    tagline: 'Coerência interna e dissecção lógica',
    summary: 'Desmonta ideias e sistemas para ver se as peças encaixam sem contradição.',
    how: 'Busca a definição exata e o princípio fundamental, mais do que o consenso ou o rótulo social. Prefere entender por conta própria a aceitar uma explicação pronta.',
    mature: 'Produz análises precisas, independentes e bem fundamentadas.',
    weak: 'Quando é a função inferior, surge sob estresse como críticas frias e repentinas ou sensação de incompetência.',
  },
  {
    code: 'Te',
    title: 'Pensamento Extrovertido',
    tagline: 'Organização e critério objetivo',
    summary: 'Organiza recursos, pessoas e regras com base em resultados e evidência externa.',
    how: 'Pergunta o que funciona na prática, onde está o gargalo e qual evidência sustenta a decisão. Gosta de metas mensuráveis e de estrutura clara.',
    mature: 'Transforma ideias em planos executáveis e decisões claras.',
    weak: 'Quando é a função inferior, aparece sob estresse como mandonismo, críticas ríspidas ou obsessão com eficiência.',
  },
  {
    code: 'Fi',
    title: 'Sentimento Introvertido',
    tagline: 'Bússola interna de valores',
    summary: 'Avalia escolhas pelo alinhamento com um código pessoal de integridade e autenticidade.',
    how: 'Não depende de aprovação pública para sentir que algo é certo ou errado. A reação costuma ser silenciosa e firme, mesmo quando destoa do grupo.',
    mature: 'Sustenta convicções éticas e respeito profundo à individualidade.',
    weak: 'Quando é a função inferior, surge sob estresse como mágoa intensa, sensação de não ser valorizado ou explosões emocionais.',
  },
  {
    code: 'Fe',
    title: 'Sentimento Extrovertido',
    tagline: 'Clima compartilhado e sintonia',
    summary: 'Sintoniza com o estado emocional do ambiente e com as normas de convivência.',
    how: 'Ajusta tom, linguagem e gestos para facilitar a conexão e reduzir o desconforto coletivo. Percebe rápido quem está de fora e o que o grupo precisa.',
    mature: 'Cria harmonia, coordena pessoas e cuida do clima do grupo.',
    weak: 'Quando é a função inferior, aparece sob estresse como hipersensibilidade à opinião alheia ou explosões emocionais.',
  },
];

const AXIS_OF: Record<string, string> = {
  Ni: 'Ni–Se',
  Se: 'Se–Ni',
  Ne: 'Ne–Si',
  Si: 'Si–Ne',
  Ti: 'Ti–Fe',
  Fe: 'Fe–Ti',
  Te: 'Te–Fi',
  Fi: 'Fi–Te',
};

const POSITION_NAMES = ['Dominante', 'Auxiliar', 'Terciária', 'Inferior'];

function typesWith(fn: string, position: number): string[] {
  return MBTI_TYPE_CODES.filter((code) => functionStack(code)[position] === fn);
}

export const FUNCAO_FICHAS: Ficha[] = FUNCTIONS.map((f) => {
  const isPerceiving = f.code[0] === 'N' || f.code[0] === 'S';
  return {
    slug: `funcao-${f.code.toLowerCase()}`,
    system: 'funcoes',
    code: f.code,
    title: f.title,
    tagline: f.tagline,
    summary: f.summary,
    facts: [
      { label: 'Tipo de função', value: isPerceiving ? 'Percepção (como capta informação)' : 'Julgamento (como decide)' },
      { label: 'Eixo', value: AXIS_OF[f.code] },
      ...POSITION_NAMES.map((name, i) => ({ label: name + ' em', value: typesWith(f.code, i).join(', ') })),
    ],
    sections: [
      { heading: 'Como aparece', paragraphs: [f.how] },
      { heading: 'Quando está bem desenvolvida', paragraphs: [f.mature] },
      { heading: 'Quando é a função mais fraca', paragraphs: [f.weak] },
      {
        heading: 'Leia com cautela',
        paragraphs: [
          'As oito funções vêm de Jung (1921). A ordem dominante–auxiliar–terciária–inferior usada aqui foi proposta depois, por Grant et al. (1983), e ampliada por John Beebe (Beebe, 2016). Os poucos testes empíricos não confirmaram nem a oposição rígida entre funções (Loomis & Singer, 1980) nem essa “dinâmica de tipos” (Reynierse, 2009). O teste de Sociônica deste site pergunta sobre as oito funções, mas com as definições e as posições do Modelo A. A ordem desta ficha vem só da teoria e não é medida aqui.',
        ],
      },
    ],
    related: typesWith(f.code, 0).map((c) => `mbti-${c.toLowerCase()}`),
  };
});
