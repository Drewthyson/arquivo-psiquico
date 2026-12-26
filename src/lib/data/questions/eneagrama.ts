import type { EnneaQuestion, EnneaType, Instinct } from '../../types';

// 48 escolhas entre duas frases: 36 comparam dois tipos e 12 comparam dois instintos.
// - Cada par de tipos aparece uma vez, e cada tipo fica 4 vezes de cada lado. Cada par de instintos aparece 4 vezes.
// - As duas frases partem da mesma situação e dão motivos diferentes: o comportamento pode ser igual, o motivo não.
// - Escolher uma frase não pode soar mais maduro, mais simpático ou mais corajoso do que escolher a outra.
// - O contraste de cada par segue a diferença descrita em `ENNEA_FONTES`, com situação e frase nossas:
//   nada de copiar ou traduzir itens de outros testes.
// Mudou uma frase? Mude a `version` do módulo em src/lib/modules.ts.

/** Ids de `FONTES` de onde saiu o contraste de cada par. */
export const ENNEA_FONTES: string[] = [
  'enneagram-institute-confusoes',
  'sociotype-eneagrama',
  'chestnut-paes-subtipos',
  'sociotype-eneagrama-subtipos',
];

export const ENNEA_QUESTIONS: EnneaQuestion[] = [
  // Tipo 1 com 2, 3, 4, 5, 6, 7, 8 e 9
  { id: 't12', prompt: 'Quando você dá um conselho, é mais porque…', a: { target: 1, text: 'existe um jeito certo de fazer, e vale a pena mostrar' }, b: { target: 2, text: 'a pessoa importa para você, e você quer estar por perto' } },
  { id: 't13', prompt: 'Quando você capricha num trabalho, é mais para…', a: { target: 1, text: 'ficar do jeito certo, porque senão você não sossega' }, b: { target: 3, text: 'ter um resultado que chame a atenção e abra portas' } },
  { id: 't14', prompt: 'Com o coração pesado e tarefas pela frente, você costuma…', a: { target: 1, text: 'cumprir as obrigações e deixar o sentimento para depois' }, b: { target: 4, text: 'entender o que sente e deixar as obrigações para depois' } },
  { id: 't15', prompt: 'Estudando um assunto, o que mais anima é…', a: { target: 1, text: 'poder usar aquilo para melhorar alguma coisa' }, b: { target: 5, text: 'entender a fundo, mesmo que não sirva para nada' } },
  { id: 't16', prompt: 'Antes de uma decisão importante, a voz na sua cabeça costuma…', a: { target: 6, text: 'levantar dúvidas e querer ouvir gente de confiança' }, b: { target: 1, text: 'cobrar o que é certo, e você já sabe bem o que é' } },
  { id: 't17', prompt: 'Quando um plano muda em cima da hora, você costuma…', a: { target: 7, text: 'ver logo o que dá para aproveitar da mudança' }, b: { target: 1, text: 'defender o combinado, que foi bem pensado' } },
  { id: 't18', prompt: 'Vendo uma injustiça, o que vem primeiro é…', a: { target: 8, text: 'o impulso de entrar na frente e proteger quem sofre' }, b: { target: 1, text: 'a certeza de que a regra tem que valer para todos' } },
  { id: 't19', prompt: 'Quando alguém de quem você gosta está errado, você costuma…', a: { target: 9, text: 'deixar passar, porque a relação vale mais que a discussão' }, b: { target: 1, text: 'dizer mesmo assim, porque a verdade vale o desconforto' } },
  // Tipo 2 com 3, 4, 5, 6, 7, 8 e 9
  { id: 't23', prompt: 'Para conquistar alguém, o seu jeito é mais…', a: { target: 2, text: 'dar atenção, lembrar dos detalhes e cuidar da pessoa' }, b: { target: 3, text: 'mostrar o seu melhor e tudo o que você sabe fazer' } },
  { id: 't24', prompt: 'Num momento de tristeza, você costuma…', a: { target: 2, text: 'procurar gente e cuidar do que os outros precisam' }, b: { target: 4, text: 'se recolher e torcer para alguém notar e vir até você' } },
  { id: 't25', prompt: 'Quando uma pessoa querida some por uns dias, você costuma…', a: { target: 2, text: 'mandar mensagem e já se oferecer para ajudar' }, b: { target: 5, text: 'respeitar o espaço, porque você também precisa do seu' } },
  { id: 't26', prompt: 'Numa amizade que está começando, você costuma…', a: { target: 2, text: 'mostrar carinho logo e fazer a pessoa se sentir querida' }, b: { target: 6, text: 'ir aos poucos, até sentir que dá para confiar' } },
  { id: 't27', prompt: 'Quando alguém chega para baixo, o seu impulso é…', a: { target: 7, text: 'levantar o astral e chamar para fazer algo divertido' }, b: { target: 2, text: 'perguntar do que a pessoa precisa e ficar ao lado dela' } },
  { id: 't28', prompt: 'Quando você quer algo de alguém, costuma…', a: { target: 8, text: 'pedir direto, mesmo que a pessoa não goste' }, b: { target: 2, text: 'dar a entender com jeito, no momento certo' } },
  { id: 't29', prompt: 'Quando você ajuda alguém, costuma ser mais para…', a: { target: 9, text: 'manter o clima bom, sem ninguém chateado' }, b: { target: 2, text: 'sentir que a pessoa gosta de você e conta com você' } },
  // Tipo 3 com 4, 5, 6, 7, 8 e 9
  { id: 't34', prompt: 'No trabalho, seria pior…', a: { target: 3, text: 'dar tudo de si e ninguém reconhecer o resultado' }, b: { target: 4, text: 'fazer sucesso com algo que não tem nada a ver com você' } },
  { id: 't35', prompt: 'Quando você domina um assunto, o que dá mais gosto é…', a: { target: 3, text: 'ver que isso leva você aonde quer chegar' }, b: { target: 5, text: 'enxergar como aquilo funciona por dentro' } },
  { id: 't36', prompt: 'Num projeto em equipe, você prefere…', a: { target: 3, text: 'ser quem se destaca e puxa o resultado' }, b: { target: 6, text: 'ser alguém com quem todo mundo pode contar' } },
  { id: 't37', prompt: 'Na viagem dos seus sonhos, pesa mais…', a: { target: 3, text: 'ser uma conquista, daquelas que pouca gente consegue' }, b: { target: 7, text: 'ter surpresa e novidade do primeiro ao último dia' } },
  { id: 't38', prompt: 'Numa disputa, o que mais importa é…', a: { target: 8, text: 'não deixar ninguém mandar em você' }, b: { target: 3, text: 'ficar entre os melhores e ser visto assim' } },
  { id: 't39', prompt: 'Num dia sem compromisso, você costuma…', a: { target: 9, text: 'deixar o tempo correr, sem pressa e sem meta' }, b: { target: 3, text: 'adiantar algo que você quer muito conquistar' } },
  // Tipo 4 com 5, 6, 7, 8 e 9
  { id: 't45', prompt: 'Quando algo mexe muito com você, o costume é…', a: { target: 4, text: 'mergulhar no sentimento até ele fazer sentido' }, b: { target: 5, text: 'se afastar um pouco e pensar com a cabeça fria' } },
  { id: 't46', prompt: 'Nos dias ruins, o que mais pesa é…', a: { target: 4, text: 'a sensação de que falta alguma coisa em você' }, b: { target: 6, text: 'a sensação de que alguma coisa vai dar errado' } },
  { id: 't47', prompt: 'Quando toca uma música triste, você costuma…', a: { target: 4, text: 'deixar tocar e sentir tudo até o fim' }, b: { target: 7, text: 'trocar por outra que levante o astral' } },
  { id: 't48', prompt: 'Quando alguém magoa você, o costume é…', a: { target: 4, text: 'guardar por muito tempo e sentir tudo de novo' }, b: { target: 8, text: 'endurecer na hora e não deixar ver que doeu' } },
  { id: 't49', prompt: 'Num grupo em que todos pensam parecido, você costuma…', a: { target: 9, text: 'relaxar e entrar no mesmo ritmo dos outros' }, b: { target: 4, text: 'perceber que vê tudo de um jeito só seu' } },
  // Tipo 5 com 6, 7, 8 e 9
  { id: 't56', prompt: 'Para formar uma opinião, você confia mais…', a: { target: 5, text: 'no que concluiu por conta própria, contra todos se for' }, b: { target: 6, text: 'no que já foi testado por gente que merece confiança' } },
  { id: 't57', prompt: 'Quando um assunto novo chama a sua atenção, você costuma…', a: { target: 5, text: 'largar o resto e ir fundo só nele por um bom tempo' }, b: { target: 7, text: 'provar um pouco e logo puxar outro assunto junto' } },
  { id: 't58', prompt: 'Quando um problema cresce, o seu primeiro passo é…', a: { target: 5, text: 'recuar para entender bem antes de mexer nele' }, b: { target: 8, text: 'partir para cima e ir resolvendo no caminho' } },
  { id: 't59', prompt: 'Quando você fica em silêncio num grupo, é mais porque…', a: { target: 5, text: 'está poupando energia e observando de fora' }, b: { target: 9, text: 'está bem assim e não quer criar atrito' } },
  // Tipo 6 com 7, 8 e 9
  { id: 't67', prompt: 'Pensando no futuro, o que aparece mais é…', a: { target: 6, text: 'o que pode dar errado, para já ir se preparando' }, b: { target: 7, text: 'o que pode ser bom, e já dá vontade de ir atrás' } },
  { id: 't68', prompt: 'Quando alguém tenta intimidar você, por dentro vem mais…', a: { target: 6, text: 'um frio na barriga, mesmo que você encare' }, b: { target: 8, text: 'um calor no peito, e recuar nem passa pela cabeça' } },
  { id: 't69', prompt: 'Quando surge um problema em casa, você costuma…', a: { target: 6, text: 'querer resolver logo, antes que ele piore' }, b: { target: 9, text: 'dar tempo ao tempo, porque muita coisa se ajeita' } },
  // Tipo 7 com 8 e 9; tipo 8 com 9
  { id: 't78', prompt: 'Na vida, o que você mais quer ter é…', a: { target: 7, text: 'muitas experiências, e liberdade para ir atrás delas' }, b: { target: 8, text: 'força e autonomia, para não depender de ninguém' } },
  { id: 't79', prompt: 'Quando você enche a agenda, é mais para…', a: { target: 7, text: 'sentir a empolgação de viver coisas boas' }, b: { target: 9, text: 'se distrair com algo leve e aquietar a cabeça' } },
  { id: 't89', prompt: 'No meio de uma discussão, você costuma…', a: { target: 8, text: 'ganhar energia e dizer tudo o que pensa' }, b: { target: 9, text: 'procurar um ponto em que os dois concordem' } },

  // Autopreservação e social
  { id: 'spso1', prompt: 'Chegando a uma festa, você repara primeiro…', a: { target: 'sp', text: 'se há onde sentar, o que comer e como ir embora' }, b: { target: 'so', text: 'em quem está com quem e em como o grupo se divide' } },
  { id: 'spso2', prompt: 'Escolhendo onde morar, pesa mais…', a: { target: 'so', text: 'o bairro ter vida e gente com quem conviver' }, b: { target: 'sp', text: 'a casa ser segura, gostosa e caber no bolso' } },
  { id: 'spso3', prompt: 'Pensando num emprego, você olha mais…', a: { target: 'sp', text: 'o salário, o horário e a distância de casa' }, b: { target: 'so', text: 'o que o lugar representa e o papel que você teria' } },
  { id: 'spso4', prompt: 'Quando a vida aperta, o que mais faz falta é…', a: { target: 'so', text: 'fazer parte de um grupo em que um apoia o outro' }, b: { target: 'sp', text: 'ter uma reserva guardada e a rotina em ordem' } },
  // Autopreservação e sexual (um a um)
  { id: 'spsx1', prompt: 'Numa conversa ótima que já entrou pela madrugada, você costuma…', a: { target: 'sp', text: 'pensar no sono e no dia seguinte, e se despedir' }, b: { target: 'sx', text: 'ficar, porque uma conversa assim é rara' } },
  { id: 'spsx2', prompt: 'Num relacionamento, faria mais falta…', a: { target: 'sx', text: 'a intensidade, como se só existissem vocês' }, b: { target: 'sp', text: 'a estabilidade, com casa e contas em ordem' } },
  { id: 'spsx3', prompt: 'Com um dinheiro extra na mão, você tende a…', a: { target: 'sp', text: 'guardar uma parte ou resolver algo da casa' }, b: { target: 'sx', text: 'gastar em algo que mexa de verdade com você' } },
  { id: 'spsx4', prompt: 'Quando algo fascina você, o costume é…', a: { target: 'sx', text: 'se jogar, mesmo que bagunce sono e comida' }, b: { target: 'sp', text: 'aproveitar, mas com sono e comida em dia' } },
  // Social e sexual (um a um)
  { id: 'sosx1', prompt: 'Num encontro com muita gente, você prefere…', a: { target: 'so', text: 'circular, saber das novidades e falar com todos' }, b: { target: 'sx', text: 'achar uma pessoa que prenda você e esquecer o resto' } },
  { id: 'sosx2', prompt: 'Na sua vida, faria mais falta…', a: { target: 'sx', text: 'alguém que faça o seu coração disparar' }, b: { target: 'so', text: 'uma turma em que você tenha o seu lugar' } },
  { id: 'sosx3', prompt: 'Quando você se dedica muito a algo, é mais porque…', a: { target: 'so', text: 'aquilo faz diferença para bastante gente' }, b: { target: 'sx', text: 'aquilo tomou conta de você por dentro' } },
  { id: 'sosx4', prompt: 'O que mais aproxima você de alguém é…', a: { target: 'sx', text: 'uma troca profunda, que só acontece entre vocês' }, b: { target: 'so', text: 'ter a mesma turma, os mesmos planos e causas' } },
];

/**
 * Ordem de apresentação: três perguntas de tipo e uma de instinto.
 *
 * Em cada rodada um tipo descansa e os outros oito formam quatro pares sem repetição; a rodada seguinte começa por um
 * par que também não repete ninguém do último.
 */
export const ENNEA_ORDER: string[] = (() => {
  const wrap = (n: number) => ((((n - 1) % 9) + 9) % 9) + 1;
  const typeIds: string[] = [];
  for (let rest = 1; rest <= 9; rest++) {
    for (const step of [1, 3, 2, 4]) {
      const [x, y] = [wrap(rest - step), wrap(rest + step)] as [EnneaType, EnneaType];
      typeIds.push(`t${Math.min(x, y)}${Math.max(x, y)}`);
    }
  }
  const pairs: [Instinct, Instinct][] = [['sp', 'so'], ['sp', 'sx'], ['so', 'sx']];
  const instinctIds = [1, 2, 3, 4].flatMap((n) => pairs.map(([x, y]) => `${x}${y}${n}`));
  return instinctIds.flatMap((id, i) => [...typeIds.slice(i * 3, i * 3 + 3), id]);
})();
