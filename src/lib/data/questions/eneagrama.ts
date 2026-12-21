import type { EnneaQuestion } from '../../types';

/**
 * 36 itens de motivação (4 por tipo) + 12 de instintos (4 por instinto), escritos para este site.
 * Os itens falam de medo, desejo e hábito automático — não de comportamento "bonito" —
 * para reduzir o efeito de autoimagem. Escala de 1 a 5.
 */
export const ENNEA_QUESTIONS: EnneaQuestion[] = [
  // Tipo 1
  { id: 'e1a', target: 1, text: 'Tenho uma voz interna que aponta o que está errado — em mim e ao meu redor.' },
  { id: 'e1b', target: 1, text: 'Me irrito por dentro quando algo não é feito do jeito certo, mesmo sem demonstrar.' },
  { id: 'e1c', target: 1, text: 'Sinto que só mereço descansar depois de fazer tudo direito.' },
  { id: 'e1d', target: 1, text: 'É difícil deixar um erro passar, mesmo que ninguém mais perceba.' },
  // Tipo 2
  { id: 'e2a', target: 2, text: 'Percebo rápido do que os outros precisam e me ofereço para ajudar.' },
  { id: 'e2b', target: 2, text: 'Me magoa quando a ajuda que dou não é reconhecida.' },
  { id: 'e2c', target: 2, text: 'Tenho mais facilidade em cuidar dos outros do que em admitir minhas próprias necessidades.' },
  { id: 'e2d', target: 2, text: 'Ser importante na vida das pessoas é uma das coisas que mais me movem.' },
  // Tipo 3
  { id: 'e3a', target: 3, text: 'Me adapto à imagem que cada ambiente valoriza para ter sucesso.' },
  { id: 'e3b', target: 3, text: 'Medir meu progresso por resultados e conquistas me dá energia.' },
  { id: 'e3c', target: 3, text: 'O que mais me incomoda é parecer fracassar diante dos outros.' },
  { id: 'e3d', target: 3, text: 'Às vezes sinto que eu sou aquilo que realizo.' },
  // Tipo 4
  { id: 'e4a', target: 4, text: 'Sinto que existe algo em mim que os outros não entendem de verdade.' },
  { id: 'e4b', target: 4, text: 'Me comparo com quem parece ter uma vida mais completa ou especial.' },
  { id: 'e4c', target: 4, text: 'Emoções intensas, mesmo as tristes, me parecem mais verdadeiras do que a normalidade.' },
  { id: 'e4d', target: 4, text: 'Ser comum, igual a todo mundo, me incomoda profundamente.' },
  // Tipo 5
  { id: 'e5a', target: 5, text: 'Preciso de bastante tempo só comigo para recarregar e pensar.' },
  { id: 'e5b', target: 5, text: 'Prefiro entender bem um assunto antes de me envolver nele.' },
  { id: 'e5c', target: 5, text: 'Pedidos de tempo e energia dos outros facilmente me parecem invasivos.' },
  { id: 'e5d', target: 5, text: 'Economizo meus recursos — tempo, dinheiro, energia — para não faltar.' },
  // Tipo 6
  { id: 'e6a', target: 6, text: 'Antes de agir, costumo antecipar tudo o que pode dar errado.' },
  { id: 'e6b', target: 6, text: 'Desconfio de quem tem autoridade até que prove ser confiável.' },
  { id: 'e6c', target: 6, text: 'Ter pessoas ou estruturas em que posso confiar é essencial para minha segurança.' },
  { id: 'e6d', target: 6, text: 'Duvido das minhas próprias decisões e procuro confirmação.' },
  // Tipo 7
  { id: 'e7a', target: 7, text: 'Mantenho várias opções e planos abertos para nunca ficar sem saída.' },
  { id: 'e7b', target: 7, text: 'Quando algo fica pesado ou triste, procuro logo uma distração ou um lado bom.' },
  { id: 'e7c', target: 7, text: 'Novidades e experiências diferentes me animam mais do que quase tudo.' },
  { id: 'e7d', target: 7, text: 'Rotina e limites me inquietam com facilidade.' },
  // Tipo 8
  { id: 'e8a', target: 8, text: 'Prefiro estar no controle a depender dos outros.' },
  { id: 'e8b', target: 8, text: 'Encaro conflitos de frente e não tenho problema em confrontar.' },
  { id: 'e8c', target: 8, text: 'Mostrar vulnerabilidade me parece perigoso.' },
  { id: 'e8d', target: 8, text: 'Protejo com muita intensidade quem considero meu.' },
  // Tipo 9
  { id: 'e9a', target: 9, text: 'Evito conflitos, mesmo quando isso significa deixar minhas vontades de lado.' },
  { id: 'e9b', target: 9, text: 'Muitas vezes é mais fácil concordar do que defender o que eu quero.' },
  { id: 'e9c', target: 9, text: 'Me distraio com tarefas pequenas e adio o que realmente importa para mim.' },
  { id: 'e9d', target: 9, text: 'Paz e harmonia ao meu redor valem mais do que ter razão.' },
  // Instinto de autopreservação
  { id: 'isp1', target: 'sp', text: 'Garantir conforto, saúde e estabilidade financeira está entre minhas prioridades.' },
  { id: 'isp2', target: 'sp', text: 'Antes de sair, penso em coisas práticas: comida, horário, dinheiro, cansaço.' },
  { id: 'isp3', target: 'sp', text: 'Perco a tranquilidade quando minhas necessidades básicas estão desorganizadas.' },
  { id: 'isp4', target: 'sp', text: 'Prefiro investir energia na minha casa e rotina do que em ampliar contatos.' },
  // Instinto social
  { id: 'iso1', target: 'so', text: 'Percebo rápido a hierarquia, os papéis e as regras não ditas de um grupo.' },
  { id: 'iso2', target: 'so', text: 'Pertencer e contribuir para um grupo ou causa é muito importante para mim.' },
  { id: 'iso3', target: 'so', text: 'Me importo com o lugar que ocupo nos grupos de que faço parte.' },
  { id: 'iso4', target: 'so', text: 'Acompanho o que acontece no meu meio: notícias, tendências, quem está com quem.' },
  // Instinto sexual (um a um)
  { id: 'isx1', target: 'sx', text: 'Busco conexões um a um que tenham química e intensidade.' },
  { id: 'isx2', target: 'sx', text: 'Pessoas, ideias ou experiências fascinantes me puxam com força.' },
  { id: 'isx3', target: 'sx', text: 'Conversas superficiais me cansam; quero profundidade e entrega.' },
  { id: 'isx4', target: 'sx', text: 'Quando algo me interessa, coloco nisso uma energia concentrada e intensa.' },
];

/** Ordem de apresentação intercalada (tipos e instintos misturados). */
export const ENNEA_ORDER: string[] = (() => {
  const types = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const letters = ['a', 'b', 'c', 'd'];
  const inst = ['sp', 'so', 'sx'];
  // Embaralhamento fixo dos tipos em cada rodada, para nunca repetir a sequência 1→9.
  const rounds = [
    [3, 7, 1, 9, 5, 2, 8, 4, 6],
    [8, 2, 6, 4, 9, 1, 5, 7, 3],
    [5, 9, 3, 7, 2, 6, 4, 8, 1],
    [6, 1, 4, 8, 3, 9, 7, 2, 5],
  ];
  const order: string[] = [];
  letters.forEach((letter, r) => {
    const seq = rounds[r];
    for (let i = 0; i < types.length; i++) {
      order.push(`e${seq[i]}${letter}`);
      if (i === 2) order.push(`i${inst[r % 3]}${r + 1}`);
      if (i === 5) order.push(`i${inst[(r + 1) % 3]}${r + 1}`);
      if (i === 8) order.push(`i${inst[(r + 2) % 3]}${r + 1}`);
    }
  });
  return order;
})();
