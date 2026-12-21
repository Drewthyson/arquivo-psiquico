import type { MbtiQuestion } from '../../types';

/**
 * 32 escolhas entre duas frases (8 por eixo), escritas para este site.
 * `a` = polo da 1ª letra do eixo (E, S, T ou J); `b` = polo oposto.
 * Na tela, o lado de cada frase é sorteado para evitar viés de posição.
 * Regra de redação: os dois lados precisam soar igualmente aceitáveis.
 */
export const MBTI_QUESTIONS: MbtiQuestion[] = [
  // ---------------------------------------------------------------- E / I
  {
    id: 'ei1',
    axis: 'EI',
    prompt: 'Depois de uma semana cheia, o que mais recarrega sua energia?',
    a: 'Sair, encontrar gente e movimentar o fim de semana.',
    b: 'Ter tempo só para mim ou com pouquíssimas pessoas, sem agenda.',
  },
  {
    id: 'ei2',
    axis: 'EI',
    prompt: 'Diante de um problema novo, você prefere…',
    a: 'pensar em voz alta, conversando com alguém.',
    b: 'organizar as ideias por dentro antes de falar.',
  },
  {
    id: 'ei3',
    axis: 'EI',
    prompt: 'Em uma reunião ou aula, você costuma…',
    a: 'falar cedo e ir ajustando a ideia no caminho.',
    b: 'falar mais tarde, quando já tem algo bem pensado.',
  },
  {
    id: 'ei4',
    axis: 'EI',
    prompt: 'Ao chegar a um lugar cheio de gente desconhecida…',
    a: 'puxo assunto e o ambiente logo fica mais interessante.',
    b: 'observo primeiro e me aproximo aos poucos.',
  },
  {
    id: 'ei5',
    axis: 'EI',
    prompt: 'Seu dia ideal de trabalho ou estudo tem…',
    a: 'muitas interações, trocas rápidas e movimento.',
    b: 'longos blocos de concentração sem interrupção.',
  },
  {
    id: 'ei6',
    axis: 'EI',
    prompt: 'Quando algo bom acontece com você, o primeiro impulso é…',
    a: 'contar logo para várias pessoas.',
    b: 'curtir em silêncio por um tempo antes de dividir.',
  },
  {
    id: 'ei7',
    axis: 'EI',
    prompt: 'Num fim de semana livre e sem planos…',
    a: 'a falta de programa me inquieta e logo procuro companhia.',
    b: 'agradeço a calmaria e aproveito em casa.',
  },
  {
    id: 'ei8',
    axis: 'EI',
    prompt: 'Sobre sua rede de relações…',
    a: 'gosto de ter muitos conhecidos e circular entre grupos.',
    b: 'prefiro poucos vínculos, mas profundos.',
  },

  // ---------------------------------------------------------------- S / N
  {
    id: 'sn1',
    axis: 'SN',
    prompt: 'Ao aprender algo novo, você prefere…',
    a: 'exemplos concretos e um passo a passo.',
    b: 'entender primeiro a ideia geral e as conexões.',
  },
  {
    id: 'sn2',
    axis: 'SN',
    prompt: 'Quando alguém conta sobre uma viagem, você presta mais atenção…',
    a: 'nos detalhes: lugares, comida, o que aconteceu.',
    b: 'no sentido: o que a pessoa viveu e o que aquilo revela.',
  },
  {
    id: 'sn3',
    axis: 'SN',
    prompt: 'Diante de um plano novo, sua primeira pergunta é…',
    a: '“isso já funcionou antes? Como vamos executar?”',
    b: '“e se fizermos diferente? O que mais isso abre?”',
  },
  {
    id: 'sn4',
    axis: 'SN',
    prompt: 'Você confia mais em…',
    a: 'experiência direta e fatos que dá para verificar.',
    b: 'intuições e padrões que ainda não dá para provar.',
  },
  {
    id: 'sn5',
    axis: 'SN',
    prompt: 'Nas conversas, você tende a…',
    a: 'falar de coisas práticas e do que está acontecendo.',
    b: 'pular para hipóteses, teorias e possibilidades.',
  },
  {
    id: 'sn6',
    axis: 'SN',
    prompt: 'Ao descrever uma pessoa, você costuma falar de…',
    a: 'como ela é e o que faz: jeito, hábitos, fatos.',
    b: 'quem ela parece ser por dentro e quem pode vir a ser.',
  },
  {
    id: 'sn7',
    axis: 'SN',
    prompt: 'O que incomoda mais você?',
    a: 'Ideias vagas que não chegam a lugar nenhum.',
    b: 'Rotina repetitiva sem espaço para inventar.',
  },
  {
    id: 'sn8',
    axis: 'SN',
    prompt: 'Sua memória mais forte é para…',
    a: 'detalhes, datas e sequências exatas.',
    b: 'a impressão geral e o significado, mesmo perdendo detalhes.',
  },

  // ---------------------------------------------------------------- T / F
  {
    id: 'tf1',
    axis: 'TF',
    prompt: 'Numa decisão difícil que afeta outras pessoas, o que pesa primeiro?',
    a: 'A coerência lógica e as consequências objetivas.',
    b: 'Como cada pessoa envolvida vai ser afetada.',
  },
  {
    id: 'tf2',
    axis: 'TF',
    prompt: 'Um amigo pede sua opinião sobre um projeto fraco. Você…',
    a: 'aponta os problemas com clareza, porque é isso que ajuda.',
    b: 'começa pelo que tem de bom e cuida do jeito de falar.',
  },
  {
    id: 'tf3',
    axis: 'TF',
    prompt: 'Num conflito de grupo, você tende a…',
    a: 'avaliar quem tem razão pelos argumentos.',
    b: 'buscar um acordo que preserve as relações.',
  },
  {
    id: 'tf4',
    axis: 'TF',
    prompt: 'O elogio que mais agrada você é ser visto como alguém…',
    a: 'competente e justo.',
    b: 'atencioso e humano.',
  },
  {
    id: 'tf5',
    axis: 'TF',
    prompt: 'Ao avaliar uma regra, você pergunta…',
    a: '“ela é consistente e vale igualmente para todos?”',
    b: '“ela faz sentido para as pessoas reais nessa situação?”',
  },
  {
    id: 'tf6',
    axis: 'TF',
    prompt: 'Quando alguém está chateado com você…',
    a: 'quero entender exatamente o que deu errado para resolver.',
    b: 'quero antes de tudo que a pessoa se sinta ouvida.',
  },
  {
    id: 'tf7',
    axis: 'TF',
    prompt: 'Num debate, você fica mais à vontade…',
    a: 'discordando abertamente, mesmo que gere atrito.',
    b: 'evitando atrito desnecessário, mesmo sem dizer tudo.',
  },
  {
    id: 'tf8',
    axis: 'TF',
    prompt: 'Entre duas propostas de trabalho, você decide mais pelo…',
    a: 'comparativo de prós e contras objetivos.',
    b: 'lugar com que se sente alinhado e onde gosta das pessoas.',
  },

  // ---------------------------------------------------------------- J / P
  {
    id: 'jp1',
    axis: 'JP',
    prompt: 'Sobre prazos, você costuma…',
    a: 'terminar com folga, para nada ficar pendente.',
    b: 'render mais perto do prazo, com a pressão.',
  },
  {
    id: 'jp2',
    axis: 'JP',
    prompt: 'Uma viagem ideal tem…',
    a: 'roteiro definido e reservas feitas.',
    b: 'só o básico decidido e espaço para improvisar.',
  },
  {
    id: 'jp3',
    axis: 'JP',
    prompt: 'Quando um plano muda em cima da hora…',
    a: 'me incomoda; prefiro o que foi combinado.',
    b: 'me adapto fácil e às vezes até prefiro.',
  },
  {
    id: 'jp4',
    axis: 'JP',
    prompt: 'Seu espaço de trabalho ou estudo costuma estar…',
    a: 'organizado: cada coisa tem seu lugar.',
    b: 'num caos funcional que eu entendo.',
  },
  {
    id: 'jp5',
    axis: 'JP',
    prompt: 'Diante de uma decisão em aberto, você prefere…',
    a: 'decidir logo e seguir em frente.',
    b: 'manter as opções abertas até ter mais informação.',
  },
  {
    id: 'jp6',
    axis: 'JP',
    prompt: 'Listas de tarefas são, para você…',
    a: 'essenciais: gosto de riscar cada item.',
    b: 'úteis às vezes, mas raramente sigo à risca.',
  },
  {
    id: 'jp7',
    axis: 'JP',
    prompt: 'Num trabalho em grupo, irrita mais você quem…',
    a: 'enrola e não cumpre o cronograma.',
    b: 'engessa tudo com regras e etapas demais.',
  },
  {
    id: 'jp8',
    axis: 'JP',
    prompt: 'Seu domingo ideal é…',
    a: 'planejado, com horários e objetivos.',
    b: 'solto, decidido conforme o humor do dia.',
  },
];

/** Ordem de apresentação: intercala os eixos para não "denunciar" o que está sendo medido. */
export const MBTI_ORDER: string[] = (() => {
  const byAxis = ['ei', 'sn', 'tf', 'jp'];
  const order: string[] = [];
  for (let i = 1; i <= 8; i++) for (const ax of byAxis) order.push(`${ax}${i}`);
  return order;
})();
