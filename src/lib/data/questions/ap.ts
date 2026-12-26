import type { ApQuestion } from '../../types';

// Psicosofia: 48 pares entre áreas da vida (Vontade, Lógica, Emoção e Física).
//
// Como as perguntas foram feitas:
// - Em cada par, os dois lados têm a MESMA atitude em áreas diferentes. Quem gosta de parecer seguro ou foge do que
//   soa inseguro faz isso dos dois lados, e a escolha continua dizendo qual área pesa mais.
// - `pos` é a atitude: 1 = firme, dispensa conselho; 2 = gosta de trocar e de cuidar dos outros; 3 = sensível, se cobra
//   e se compara; 4 = dá pouca importância e deixa com os outros.
// - Cada posição compara cada par de áreas duas vezes, uma de cada lado (6 pares × 2 × 4 posições = 48).
// - O sentido de cada posição e de cada área segue `AP_FONTES`, com situação e frase nossas: nada de copiar ou traduzir.
// Mudou uma frase? Mude a `version` do módulo em src/lib/modules.ts.

/** Ids de `FONTES` de onde saiu o sentido das posições e das áreas. */
export const AP_FONTES: string[] = ['best-socionics-psicosofia', 'best-socionics-posicoes', 'psychosophy-library'];

export const AP_QUESTIONS: ApQuestion[] = [
  // ---------------------------------------------------------------- 1ª posição: firme
  { id: 'p1vl1', pos: 1, prompt: 'Ninguém muda a sua cabeça quando o assunto é…', a: { target: 'V', text: 'o que você quer fazer da sua vida' }, b: { target: 'L', text: 'o que você concluiu sobre um tema' } },
  { id: 'p1vl2', pos: 1, prompt: 'Quando muita gente fica contra você, o que continua firme é…', a: { target: 'L', text: 'a sua opinião, porque você pensou bem nela' }, b: { target: 'V', text: 'a sua decisão, porque é isso que você quer' } },
  { id: 'p1ve1', pos: 1, prompt: 'Você não pede licença a ninguém para…', a: { target: 'V', text: 'escolher o seu rumo e ir atrás dele' }, b: { target: 'E', text: 'mostrar o que sente na hora em que sente' } },
  { id: 'p1ve2', pos: 1, prompt: 'Numa situação nova, você se apoia primeiro…', a: { target: 'E', text: 'no que está sentindo, seja bom ou ruim' }, b: { target: 'V', text: 'na sua determinação de fazer dar certo' } },
  { id: 'p1vf1', pos: 1, prompt: 'Pedir conselho faz menos sentido para…', a: { target: 'V', text: 'decidir aonde você quer chegar' }, b: { target: 'F', text: 'decidir do que o seu corpo precisa' } },
  { id: 'p1vf2', pos: 1, prompt: 'Se alguém quer impor o próprio jeito, você não abre mão…', a: { target: 'F', text: 'da sua comida, do seu canto e do seu conforto' }, b: { target: 'V', text: 'dos seus planos e da palavra final sobre eles' } },
  { id: 'p1le1', pos: 1, prompt: 'Você dispensa a aprovação dos outros para…', a: { target: 'L', text: 'ter certeza de uma conclusão sua' }, b: { target: 'E', text: 'amar o que ama e sentir o que sente' } },
  { id: 'p1le2', pos: 1, prompt: 'O que sai de você com mais força é…', a: { target: 'E', text: 'a emoção, que aparece no rosto e na voz' }, b: { target: 'L', text: 'a opinião, que vem curta e sem rodeios' } },
  { id: 'p1lf1', pos: 1, prompt: 'Você confia de olhos fechados…', a: { target: 'L', text: 'no seu raciocínio, mais do que no dos outros' }, b: { target: 'F', text: 'no seu corpo, mais do que nas dicas dos outros' } },
  { id: 'p1lf2', pos: 1, prompt: 'Sem precisar perguntar a ninguém, você sabe…', a: { target: 'F', text: 'o que comer, vestir e comprar para viver bem' }, b: { target: 'L', text: 'o que pensar de um assunto que já estudou' } },
  { id: 'p1ef1', pos: 1, prompt: 'Nem adianta tentar convencer você a…', a: { target: 'E', text: 'sentir outra coisa ou esconder o que sente' }, b: { target: 'F', text: 'comer, vestir ou morar de um jeito diferente' } },
  { id: 'p1ef2', pos: 1, prompt: 'Depois de um dia ruim, você se recupera por conta própria…', a: { target: 'F', text: 'comendo bem, descansando e cuidando do corpo' }, b: { target: 'E', text: 'chorando, cantando ou pondo tudo para fora' } },

  // ---------------------------------------------------------------- 2ª posição: gosta de trocar
  { id: 'p2vl1', pos: 2, prompt: 'Você gosta de ajudar alguém a…', a: { target: 'V', text: 'descobrir o que quer e tomar coragem para tentar' }, b: { target: 'L', text: 'enxergar um problema por outro lado, sem pressa' } },
  { id: 'p2vl2', pos: 2, prompt: 'Num grupo, o papel que você mais curte é…', a: { target: 'L', text: 'fazer perguntas e ouvir o que cada um pensa' }, b: { target: 'V', text: 'juntar as vontades num plano bom para todos' } },
  { id: 'p2ve1', pos: 2, prompt: 'Quando uma pessoa querida está mal, você gosta de…', a: { target: 'V', text: 'dar força e pensar com ela no próximo passo' }, b: { target: 'E', text: 'ouvir o que ela sente e deixar o clima mais leve' } },
  { id: 'p2ve2', pos: 2, prompt: 'O que você faz por prazer, sem esperar resultado, é…', a: { target: 'E', text: 'brincar com os sentimentos e o humor da turma' }, b: { target: 'V', text: 'fazer planos e conversar sobre sonhos alheios' } },
  { id: 'p2vf1', pos: 2, prompt: 'O seu jeito mais natural de cuidar é…', a: { target: 'V', text: 'apoiar a pessoa no que ela quer realizar' }, b: { target: 'F', text: 'cozinhar, dar colo ou deixar a casa gostosa' } },
  { id: 'p2vf2', pos: 2, prompt: 'Recebendo amigos, o que mais diverte você é…', a: { target: 'F', text: 'caprichar na comida e no conforto de cada um' }, b: { target: 'V', text: 'combinar uma viagem ou um projeto em conjunto' } },
  { id: 'p2le1', pos: 2, prompt: 'Uma conversa boa, para você, é aquela em que…', a: { target: 'L', text: 'as ideias vão e voltam, e alguém muda de opinião' }, b: { target: 'E', text: 'os sentimentos vão e voltam, e alguém se abre' } },
  { id: 'p2le2', pos: 2, prompt: 'Vendo um filme com alguém, a melhor parte é…', a: { target: 'E', text: 'reparar no que a pessoa sente em cada cena' }, b: { target: 'L', text: 'discutir depois o que a história quis dizer' } },
  { id: 'p2lf1', pos: 2, prompt: 'Com um amigo, o que dá mais gosto é…', a: { target: 'L', text: 'debater um assunto até tarde, sem ter que vencer' }, b: { target: 'F', text: 'cozinhar, comer bem ou se mexer em companhia' } },
  { id: 'p2lf2', pos: 2, prompt: 'Você se anima quando alguém pede…', a: { target: 'F', text: 'uma dica de receita, de treino ou de casa' }, b: { target: 'L', text: 'um palpite sobre uma ideia ou uma dúvida' } },
  { id: 'p2ef1', pos: 2, prompt: 'Para aproximar as pessoas, você costuma…', a: { target: 'E', text: 'contar casos, brincar e criar um clima bom' }, b: { target: 'F', text: 'oferecer comida, um abraço e um canto gostoso' } },
  { id: 'p2ef2', pos: 2, prompt: 'Num passeio em grupo, você repara mais…', a: { target: 'F', text: 'se alguém está com fome, com frio ou sem fôlego' }, b: { target: 'E', text: 'se alguém está triste e no que faria a pessoa rir' } },

  // ---------------------------------------------------------------- 3ª posição: sensível
  { id: 'p3vl1', pos: 3, prompt: 'O que dói mais ouvir é…', a: { target: 'V', text: '“você não tem força de vontade”' }, b: { target: 'L', text: '“você não entendeu nada”' } },
  { id: 'p3vl2', pos: 3, prompt: 'Falando em público, o maior receio é…', a: { target: 'L', text: 'travar na explicação ou dizer uma bobagem' }, b: { target: 'V', text: 'perder o respeito e parecer sem autoridade' } },
  { id: 'p3ve1', pos: 3, prompt: 'Depois de uma discussão, o que fica na sua cabeça é…', a: { target: 'V', text: 'se você cedeu demais ou se impôs demais' }, b: { target: 'E', text: 'se você mostrou demais o que sentia' } },
  { id: 'p3ve2', pos: 3, prompt: 'Com quem ainda está conhecendo, você hesita em…', a: { target: 'E', text: 'demonstrar carinho e dizer o que sente' }, b: { target: 'V', text: 'dizer o que quer e pedir que respeitem' } },
  { id: 'p3vf1', pos: 3, prompt: 'Quando você se compara com os outros, é mais…', a: { target: 'V', text: 'nas conquistas e na firmeza para chegar lá' }, b: { target: 'F', text: 'na aparência, no corpo ou no dinheiro' } },
  { id: 'p3vf2', pos: 3, prompt: 'O elogio que você guarda por mais tempo é sobre…', a: { target: 'F', text: 'a sua beleza, o seu corpo ou o seu bom gosto' }, b: { target: 'V', text: 'a sua garra, a sua coragem ou a sua liderança' } },
  { id: 'p3le1', pos: 3, prompt: 'O silêncio de alguém faz você pensar…', a: { target: 'L', text: 'que o que você falou não fez sentido' }, b: { target: 'E', text: 'que a pessoa deixou de gostar de você' } },
  { id: 'p3le2', pos: 3, prompt: 'Você ensaia mais antes de…', a: { target: 'E', text: 'contar a alguém o que sente de verdade' }, b: { target: 'L', text: 'defender uma ideia com quem entende muito' } },
  { id: 'p3lf1', pos: 3, prompt: 'Você costuma se cobrar por…', a: { target: 'L', text: 'ainda saber pouco ou não se explicar direito' }, b: { target: 'F', text: 'cuidar mal do corpo, da casa ou do dinheiro' } },
  { id: 'p3lf2', pos: 3, prompt: 'Uma crítica que estraga o seu dia é sobre…', a: { target: 'F', text: 'a sua roupa, o seu peso ou a sua casa' }, b: { target: 'L', text: 'a sua inteligência ou o seu argumento' } },
  { id: 'p3ef1', pos: 3, prompt: 'Antes de uma festa, o que preocupa mais é…', a: { target: 'E', text: 'ficar sem graça e não conseguir se soltar' }, b: { target: 'F', text: 'a roupa, o cabelo e como o corpo vai parecer' } },
  { id: 'p3ef2', pos: 3, prompt: 'Uma brincadeira que incomoda você é sobre…', a: { target: 'F', text: 'a sua aparência ou o quanto você come' }, b: { target: 'E', text: 'o seu jeito de rir, chorar ou dar carinho' } },

  // ---------------------------------------------------------------- 4ª posição: dá pouca importância
  { id: 'p4vl1', pos: 4, prompt: 'Por você, tudo bem outra pessoa…', a: { target: 'V', text: 'escolher o programa e dizer a hora de ir' }, b: { target: 'L', text: 'explicar o assunto e tirar a conclusão' } },
  { id: 'p4vl2', pos: 4, prompt: 'Você dá pouca importância a…', a: { target: 'L', text: 'ter opinião formada sobre as coisas' }, b: { target: 'V', text: 'ter o comando ou a palavra final' } },
  { id: 'p4ve1', pos: 4, prompt: 'Você deixa fácil nas mãos dos outros…', a: { target: 'V', text: 'a decisão sobre o que o grupo vai fazer' }, b: { target: 'E', text: 'o clima da conversa, seja alegre ou sério' } },
  { id: 'p4ve2', pos: 4, prompt: 'Quando a semana aperta, você nem lembra…', a: { target: 'E', text: 'de reparar no que está sentindo' }, b: { target: 'V', text: 'das metas que tinha para você' } },
  { id: 'p4vf1', pos: 4, prompt: 'Você muda sem drama, só porque alguém pediu…', a: { target: 'V', text: 'os planos do dia ou a ordem das coisas' }, b: { target: 'F', text: 'o cardápio, a roupa ou o lugar de dormir' } },
  { id: 'p4vf2', pos: 4, prompt: 'Faz pouca diferença para você…', a: { target: 'F', text: 'se a casa e a comida são simples' }, b: { target: 'V', text: 'se é você ou outra pessoa quem decide' } },
  { id: 'p4le1', pos: 4, prompt: 'Você costuma pegar dos outros, sem notar…', a: { target: 'L', text: 'a opinião sobre um assunto que mal conhece' }, b: { target: 'E', text: 'a alegria ou a tristeza de quem está perto' } },
  { id: 'p4le2', pos: 4, prompt: 'Você passa bem um bom tempo sem…', a: { target: 'E', text: 'falar de sentimentos ou se emocionar' }, b: { target: 'L', text: 'debater ideias ou pensar em teorias' } },
  { id: 'p4lf1', pos: 4, prompt: 'Numa fase corrida, a primeira coisa que você larga é…', a: { target: 'L', text: 'a leitura, o estudo e as grandes questões' }, b: { target: 'F', text: 'a boa comida, o descanso e a arrumação' } },
  { id: 'p4lf2', pos: 4, prompt: 'Você entrega a outra pessoa sem pensar duas vezes…', a: { target: 'F', text: 'as compras, a comida e a arrumação' }, b: { target: 'L', text: 'a pesquisa, a análise e a explicação' } },
  { id: 'p4ef1', pos: 4, prompt: 'Elogio ou crítica, pouco muda quando o assunto é…', a: { target: 'E', text: 'o seu jeito de demonstrar emoção' }, b: { target: 'F', text: 'a sua roupa, o seu corpo ou a sua casa' } },
  { id: 'p4ef2', pos: 4, prompt: 'Você costuma ser a última pessoa a notar…', a: { target: 'F', text: 'que está com fome, frio ou cansaço' }, b: { target: 'E', text: 'que está com raiva, tristeza ou saudade' } },
];

/**
 * Ordem de apresentação: as quatro posições se revezam, e o par de áreas muda de uma pergunta para a outra.
 * Cada posição tem 12 perguntas seguidas na lista; os passos 5 e 3 percorrem todas sem repetir.
 */
export const AP_ORDER: string[] = AP_QUESTIONS.map((_, i) => {
  const pos = i % 4;
  const round = Math.floor(i / 4);
  return AP_QUESTIONS[pos * 12 + ((round * 5 + pos * 3) % 12)].id;
});
