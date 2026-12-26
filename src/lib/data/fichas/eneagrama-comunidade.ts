import type { EnneaType, Instinct } from '../../types';

// O que os sites e as escolas dizem de cada tipo e instinto, em palavras nossas.
// Os sinais são exemplos nossos para traços que eles descrevem: nada de reaproveitar o exemplo de um site.
// Motivação, sinais e confusões: Enneagram Institute, Sociotype e Eclectic Energies; contratipo: Naranjo e Chestnut (ver `FONTES`).
// A divergência aponta um ponto em que os textos lidos não combinam entre si.

export interface TipoEneagrama {
  /** O que move por dentro, em dois parágrafos. */
  move: string[];
  sinais: string[];
  /** Asa do vizinho de trás no círculo e asa do vizinho da frente. */
  asas: [string, string];
  pressao: string;
  cresce: string;
  confunde: { type: EnneaType; text: string }[];
  /** O subtipo que vai contra o jeito mais conhecido do tipo. */
  contratipo: { inst: Instinct; text: string };
  divergencia: string;
}

export const TIPOS_ENEAGRAMA: Record<EnneaType, TipoEneagrama> = {
  1: {
    move: [
      'Quem é do tipo 1 vive com uma régua na mão. Mede o que fez, o que disse e até o que pensou, e quase nada alcança a medida. De tão antigo, esse hábito nem parece cobrança: parece só ter caráter.',
      'A raiva existe, mas soa como um defeito a esconder. Ela escapa em impaciência e comentário seco, junto com a impressão de carregar mais peso do que os outros sem que ninguém agradeça.',
    ],
    sinais: [
      'Arruma a mesa dos outros enquanto conversa.',
      'Corrige uma palavra no meio da história de alguém, sem notar que interrompeu.',
      'Só relaxa quando a lista do dia acaba, e a lista cresce.',
      'Cumpre o combinado à risca e estranha quem não cumpre.',
      'Jura que não está com raiva, de cara fechada.',
    ],
    asas: [
      'mais calma e reservada. Prefere pensar e trabalhar nos bastidores, e guarda a crítica para dentro.',
      'mais calorosa e envolvida com gente. Leva o desejo de melhorar as coisas para o ensino, a ajuda e a defesa de causas.',
    ],
    pressao:
      'A disciplina cede e vem um mau humor difícil de explicar. A cobrança que ia para fora se volta para dentro, e a pessoa se isola com a impressão de ter um defeito de fábrica.',
    cresce:
      'Aparecem a leveza e o improviso. Dá para rir do próprio erro, mudar de plano só por gosto e aceitar o que ficou bom o bastante.',
    confunde: [
      { type: 6, text: 'os dois são responsáveis e querem acertar. O 1 já tem a resposta e cobra que ela seja seguida; o 6 fica em dúvida e consulta outras pessoas.' },
      { type: 3, text: 'os dois trabalham muito e bem. O 1 capricha mesmo que ninguém veja; o 3 ajusta o esforço ao que vai ser valorizado.' },
      { type: 8, text: 'os dois são firmes e vão para o confronto. O 1 briga pelo que acha correto; o 8, pelo que quer e por quem protege.' },
    ],
    contratipo: {
      inst: 'sx',
      text: 'É o 1 que mostra a raiva. Em vez de se cobrar, cobra os outros: quer mudar a pessoa amada, o grupo, a sociedade. Pela intensidade, costuma ser confundido com o 8.',
    },
    divergencia:
      'O Enneagram Institute descreve uma crítica que mira a si e aos outros ao mesmo tempo. A academia Chestnut-Paes separa: só o 1 de autopreservação vive tentando se consertar; o social já se vê como o modelo certo, e o um a um quer consertar os outros.',
  },
  2: {
    move: [
      'A pergunta de fundo é “eu faço falta para alguém?”. Dar atenção, lembrar do que cada um gosta e resolver a vida dos outros são formas de garantir que a resposta seja sim.',
      'O orgulho deste tipo se disfarça de modéstia: cuida de todos e garante que não precisa de nada. A necessidade existe, só não é dita, e a mágoa cresce quando ninguém adivinha.',
    ],
    sinais: [
      'Puxa para a conversa quem ficou no canto.',
      'Aparece com o bolo preferido de quem faz aniversário sem que ninguém peça.',
      'Diz “imagina, não precisa” para qualquer oferta de ajuda.',
      'Começa a ajudar antes de perguntar se a pessoa quer.',
      'Fecha a cara quando ninguém repara no que fez.',
    ],
    asas: [
      'mais contida e séria. Ajuda por dever, de forma organizada, e se cobra para fazer o certo.',
      'mais sociável e vistosa. Gosta de receber, de apresentar pessoas e de ser lembrada por isso.',
    ],
    pressao:
      'A gentileza vira cobrança. A conta dos favores, que ninguém sabia que existia, aparece de uma vez e em tom de ordem.',
    cresce:
      'A atenção que ia toda para fora começa a voltar. A pessoa reconhece o que sente, inclusive a parte feia, faz algo só por gosto e deixa que cuidem dela.',
    confunde: [
      { type: 9, text: 'os dois se adaptam aos outros. O 2 quer ser importante para alguém e repara se foi notado; o 9 quer paz e não faz questão de aparecer.' },
      { type: 6, text: 'os dois podem ser calorosos e prestativos. O 2 quer intimidade e se mostra logo; o 6 quer apoio e vai com cuidado.' },
      { type: 4, text: 'os dois são emotivos e querem laços fortes. O 2 vai até as pessoas e sabe o que elas sentem; o 4 se recolhe e sabe melhor o que ele mesmo sente.' },
    ],
    contratipo: {
      inst: 'sp',
      text: 'É o 2 que, em vez de cuidar, faz os outros cuidarem dele. Tem um jeito jovem, brincalhão e charmoso, e receia se apegar. Pode parecer um 6 ou um 7.',
    },
    divergencia:
      'A Eclectic Energies fala de alguém que se dedica tanto aos outros que esquece de si. A academia Chestnut-Paes descreve, no 2 de autopreservação, o contrário: alguém que quer ser amado por quem é, e não pelo que oferece.',
  },
  3: {
    move: [
      'O valor próprio parece depender do que dá para mostrar. Por isso a pessoa lê rápido o que cada ambiente aplaude e vira aquilo, muitas vezes sem notar que mudou.',
      'O risco é a vitrine crescer mais do que a casa. A vida vai bem no papel e, ainda assim, algo parece distante, como se o sucesso fosse de um personagem.',
    ],
    sinais: [
      'Transforma conversa solta em lista de próximos passos.',
      'Fala de um jeito na reunião e de outro no churrasco, e cai bem nos dois.',
      'Vive com a agenda lotada e conta isso com certo gosto.',
      'Empurra a tristeza para depois da entrega.',
      'Procura o caminho mais curto até o resultado.',
    ],
    asas: [
      'mais calorosa e falante. Busca o sucesso por meio das pessoas e do carisma.',
      'mais reservada e séria. Quer se destacar pela qualidade e pela marca pessoal do que faz.',
    ],
    pressao:
      'O motor desliga. Quem rendia muito começa a adiar, a se distrair com qualquer coisa e a cumprir o resto sem vontade.',
    cresce:
      'Entram a lealdade e o trabalho em conjunto. A pessoa ajuda a equipe a ganhar sem precisar do crédito, mantém um compromisso que não rende aplauso e fala do que não deu certo.',
    confunde: [
      { type: 8, text: 'os dois são ambiciosos e passam por cima de obstáculos. O 3 quer ser admirado e cuida da imagem; o 8 quer autonomia e não se importa de desagradar.' },
      { type: 7, text: 'os dois têm muita energia e muitos planos. O 3 aguenta a parte chata para chegar à meta; o 7 perde o interesse quando a novidade acaba.' },
      { type: 5, text: 'os dois podem dominar um assunto. O 3 quer que esse domínio renda reconhecimento; o 5 quer entender, mesmo que ninguém fique sabendo.' },
    ],
    contratipo: {
      inst: 'sp',
      text: 'É o 3 que se orgulha de não ser vaidoso. Quer ser bom de verdade, e não só parecer, e evita falar das próprias conquistas. Costuma ser confundido com o 1.',
    },
    divergencia:
      'A emoção central muda de nome conforme a escola. O Sociotype conta que Ichazo falava em engano e que Naranjo trocou por vaidade. O peso muda: no primeiro nome, o problema é a mentira; no segundo, o cuidado sem fim com a imagem.',
  },
  4: {
    move: [
      'O 4 olha para a vida como quem olha para uma foto com alguém recortado: o buraco chama mais atenção do que o resto. A saudade pode ser de uma pessoa, de uma época ou de algo que nem chegou a existir.',
      'Daí vem a impressão de ser diferente, e de um jeito que dói. Com o tempo, essa diferença também vira tesouro: se ninguém entende, pelo menos é algo só seu.',
    ],
    sinais: [
      'Põe a música triste para tocar de novo.',
      'Responde “é complicado” quando perguntam como está, e é mesmo.',
      'Se encanta por alguém distante e esfria quando a convivência fica comum.',
      'Tem a impressão de que os outros receberam um manual da vida.',
      'Evita a roupa, o presente e a palavra que todo mundo usaria.',
    ],
    asas: [
      'mais sociável e ligada ao efeito que causa. Quer que o seu lado único seja visto.',
      'mais recolhida e pensativa. Prefere criar longe dos olhos dos outros e cansa rápido de gente.',
    ],
    pressao:
      'Quem prezava a própria independência passa a se agarrar. A distância assusta, a ajuda sai em excesso e a pessoa pede provas de afeto o tempo todo.',
    cresce:
      'Chega a constância. A pessoa trabalha num dia sem inspiração, cuida da parte prática da vida e age por princípio, sem esperar o humor certo.',
    confunde: [
      { type: 9, text: 'os dois podem ser sonhadores e quietos. O 4 sente tudo com nitidez e fica com a dor; o 9 se desliga dela e às vezes nem sabe o que sente.' },
      { type: 6, text: 'os dois se sentem frágeis. No 4, a dor vem de sentir uma falta em si; no 6, a aflição vem do que ainda pode acontecer.' },
      { type: 5, text: 'os dois se recolhem e têm um mundo interno rico. O 4 quer ser compreendido no que sente; o 5 guarda o sentimento e transforma tudo em ideia.' },
    ],
    contratipo: {
      inst: 'sp',
      text: 'É o 4 que sofre calado. Aguenta, trabalha muito e exige demais de si, em vez de falar da dor. Costuma ser confundido com o 1.',
    },
    divergencia:
      'A Eclectic Energies diz que o 4 tende a ser indulgente consigo quando está mal. A academia Chestnut-Paes descreve um 4 de autopreservação que faz o oposto: é duro consigo, aguenta a falta em silêncio e espera ser amado pelo esforço.',
  },
  5: {
    move: [
      'A pessoa sente que tem pouca bateria e que o mundo pede muito. Cada convite, conversa ou favor passa por uma conta silenciosa, e recolher-se é a forma de não ficar no zero.',
      'Entender é a outra proteção: quem sabe como uma coisa funciona se sente menos à mercê dela. O sentimento costuma ser notado com atraso, quando a pessoa já está longe e em silêncio.',
    ],
    sinais: [
      'Ouve a reunião inteira e fala uma vez, no fim.',
      'Escapa da conversa fiada, mas rende horas no assunto que domina.',
      'Gosta de visita com hora marcada, para chegar e para ir embora.',
      'Tem amigos que nem sabem uns dos outros.',
      'Só entende no dia seguinte que ficou triste.',
    ],
    asas: [
      'mais emotiva e criativa. Junta análise e sensibilidade, e se expressa de um jeito próprio.',
      'mais prática e ligada aos seus. Usa o que sabe para resolver problemas junto de um grupo de confiança.',
    ],
    pressao:
      'A economia de energia desanda. Vem a agitação: mil abas abertas, decisão por impulso, distração em cima de distração.',
    cresce:
      'O que estava só na cabeça ganha corpo. A pessoa se posiciona, assume a frente de algo e testa a ideia no mundo antes de saber tudo.',
    confunde: [
      { type: 9, text: 'os dois são quietos e pedem pouco. O 5 tem opinião firme e guarda para si; o 9 muitas vezes ainda não sabe qual é a sua.' },
      { type: 6, text: 'os dois pensam muito e se previnem. O 5 confia no que concluiu por conta própria; o 6 procura uma referência segura e testa quem está por perto.' },
      { type: 1, text: 'os dois podem ser reservados e exigentes. O 1 olha para como as coisas deveriam ser e parte para corrigir; o 5 olha para como elas são e se contenta em entender.' },
    ],
    contratipo: {
      inst: 'sx',
      text: 'É o 5 romântico. Continua reservado com quase todo mundo, mas procura uma pessoa de confiança total com quem dividir a vida interior. Costuma ser confundido com o 4.',
    },
    divergencia:
      'Por que o 5 se recolhe? Para o Enneagram Institute, o medo é não dar conta: ele se prepara até se sentir capaz. O Sociotype parte da avareza de que fala Naranjo e aponta outra causa: a sensação de ter pouca energia para gastar.',
  },
  6: {
    move: [
      'A dúvida chega primeiro. A cabeça ensaia o que pode dar errado para que nada pegue a pessoa de surpresa. Com problema de verdade, isso vale ouro; com problema imaginado, cansa.',
      'Falta confiança no próprio julgamento, e por isso ela procura algo firme em que se apoiar: uma pessoa, um grupo, uma regra, uma crença. Ao mesmo tempo, desconfia desse apoio e o põe à prova.',
    ],
    sinais: [
      'Confere mais de uma vez se trancou a porta e a que horas sai o ônibus.',
      'Faz a pergunta chata que salva o plano.',
      'Decide e logo procura alguém para confirmar.',
      'Faz piada da própria ansiedade.',
      'Demora para confiar num amigo novo e depois não larga mais.',
      'Obedece à chefia na segunda e discute com ela na terça.',
    ],
    asas: [
      'mais reservada e estudiosa. Procura segurança em provas, método e gente que entende do assunto.',
      'mais sociável e bem-humorada. Procura segurança na turma e na vida movimentada.',
    ],
    pressao:
      'A busca por apoio vira corrida. A pessoa quer resultado, cuida da imagem e compete, sem se reconhecer muito nisso.',
    cresce:
      'Vem o chão firme. A pessoa confia no que percebeu, descansa sem ter resolvido tudo e deixa uma boa notícia ser só uma boa notícia.',
    confunde: [
      { type: 8, text: 'os dois enfrentam quem ameaça. O 6 encara com o medo por baixo e pode recuar depois; o 8 parte da vontade e estranha a ideia de recuar.' },
      { type: 1, text: 'os dois são corretos e cumprem o dever. O 6 segue a regra para ficar em segurança; o 1, porque acredita nela.' },
      { type: 9, text: 'os dois podem ser gentis e evitar briga. O 6 sabe dizer o que o preocupa e desabafa; o 9 parece calmo e nem percebe que algo o incomoda.' },
    ],
    contratipo: {
      inst: 'sx',
      text: 'É o 6 que vai para cima do medo. Mostra força e parece pronto para a briga, porque atacar primeiro acalma. Costuma ser confundido com o 8.',
    },
    divergencia:
      'A academia Chestnut-Paes liga o enfrentamento do medo ao 6 um a um. O Sociotype acha que não é tão simples: qualquer 6 poderia fugir do medo ou partir para cima dele, conforme a história e o momento.',
  },
  7: {
    move: [
      'A alegria deste tipo é de verdade, e também é um jeito de correr. Enquanto há novidade pela frente, sobra pouco tempo para o que dói, prende ou entedia.',
      'Escolher uma coisa significa abrir mão das outras, e isso incomoda. Quando algo ruim acontece, o lado bom aparece quase na hora. Às vezes ele existe mesmo; às vezes serve para pular o sentimento.',
    ],
    sinais: [
      'Tem cinco projetos começados e nenhum na reta final.',
      'Dá a má notícia já com a lição aprendida.',
      'Diz “vamos marcar” e não marca, caso apareça algo melhor.',
      'Junta dois assuntos que ninguém juntaria e tira graça disso.',
      'Levanta para buscar água quando a conversa pesa.',
    ],
    asas: [
      'mais ligada às pessoas e responsável. Brinca muito, mas a ansiedade aparece mais.',
      'mais direta e realizadora. Tem apetite por resultado, negócio e bens, e enfrenta quem atrapalha.',
    ],
    pressao:
      'O otimismo azeda. A pessoa fica rígida, reclama do que está malfeito e perde a paciência com os outros e consigo.',
    cresce:
      'O interesse ganha raiz. A pessoa fica num assunto até conhecê-lo de verdade, aguenta um dia sem graça e deixa a tristeza chegar e ir embora.',
    confunde: [
      { type: 8, text: 'os dois são diretos e detestam limites. O 7 quer variedade e larga o que perdeu a graça; o 8 quer intensidade e insiste até conseguir.' },
      { type: 9, text: 'os dois são otimistas e fogem de assunto pesado. O 7 procura agito para se empolgar; o 9 se ocupa para continuar sossegado.' },
      { type: 6, text: 'os dois lidam com ansiedade. O 7 pensa no que pode ser bom e segue; o 6 pensa no que pode dar errado e se prepara.' },
    ],
    contratipo: {
      inst: 'so',
      text: 'É o 7 que segura o próprio prazer. Abre mão da melhor parte para servir a um grupo ou a um ideal, e gosta de ser reconhecido por isso. Costuma ser confundido com o 2.',
    },
    divergencia:
      'A Eclectic Energies apresenta o 7 como alguém prático e bom de contatos. Para a academia Chestnut-Paes, isso descreve só o 7 de autopreservação; o um a um seria um sonhador, que vive mais na imaginação do que na vida comum.',
  },
  8: {
    move: [
      'A regra de fundo é não ficar na mão de ninguém. Em algum momento, mostrar fraqueza pareceu perigoso demais, e a força tomou o lugar dela. Hoje a troca é automática: onde outra pessoa choraria, o 8 endurece.',
      'Meia dose tem pouca graça. A intensidade faz a pessoa se sentir viva, no trabalho, na mesa ou numa discussão, e também encobre um lado sensível que poucos conhecem.',
    ],
    sinais: [
      'Diz em voz alta o que os outros comentam pelos cantos.',
      'Cutuca quem acabou de conhecer para ver se a pessoa aguenta.',
      'Assume o comando quando ninguém decide.',
      'Compra a briga de um amigo sem que ele peça.',
      'Vai trabalhar com febre e acha exagero parar.',
    ],
    asas: [
      'mais agitada e expansiva. Tem humor rápido, gosto por risco e vontade de novidade.',
      'mais calma e paciente. Fala pouco, observa e impõe respeito sem levantar a voz.',
    ],
    pressao:
      'Quem ia para cima some. A pessoa se tranca, esfria, desconfia e responde com silêncio.',
    cresce:
      'A armadura afrouxa. A pessoa cuida sem mandar, admite que algo doeu e descobre que receber carinho não tira a força de ninguém.',
    confunde: [
      { type: 6, text: 'os dois podem ser desafiadores. No 8 há pouca ansiedade por baixo da ação; no 6 que enfrenta o medo, ela escapa se a tensão demora.' },
      { type: 3, text: 'os dois querem vencer. Para o 8, fracassar ensina e o que conta é a independência; para o 3, fracassar envergonha e o que conta é ser admirado.' },
      { type: 7, text: 'os dois têm energia de sobra. A do 8 é física e concentrada num alvo; a do 7 é mental e se espalha por vários.' },
    ],
    contratipo: {
      inst: 'so',
      text: 'É o 8 que põe a força a serviço dos outros. Parece menos agressivo, é leal e corre para defender quem precisa. Costuma ser confundido com o 2.',
    },
    divergencia:
      'O Sociotype diz que o 8 liga pouco para a própria imagem. A academia Chestnut-Paes descreve um 8 um a um que quer a atenção de todos e toma conta do ambiente. As duas descrições não se encaixam bem.',
  },
  9: {
    move: [
      'Manter a paz custa um preço discreto: a própria vontade vai ficando baixinha. A pessoa se ajusta tão bem aos outros que, quando perguntam o que ela quer, precisa parar para descobrir.',
      'A preguiça deste tipo não é do corpo. Muita gente do 9 trabalha demais. O que fica parado é o que diz respeito a si, trocado por rotina, tela, comida ou tarefa miúda.',
    ],
    sinais: [
      'Responde “tanto faz” e mais tarde percebe que não era bem assim.',
      'Vira juiz de briga alheia porque entende os dois lados.',
      'Volta ao mesmo lugar nas férias e gosta disso.',
      'Diz sim e atrasa, em vez de dizer não.',
      'Explode por uma bobagem e só então nota a raiva guardada.',
    ],
    asas: [
      'mais firme e presente. Continua querendo paz, mas toma posição quando algo importa.',
      'mais idealista e discreta. Tem princípios claros e uma vida interior cheia de imaginação.',
    ],
    pressao:
      'O sossego acaba. Tudo vira motivo de preocupação, cada opção parece arriscada, e até gente de confiança passa a ser vista com suspeita.',
    cresce:
      'A pessoa acorda para a própria vida. Traça uma meta que é dela, gasta energia nisso e aguenta que alguém não goste.',
    confunde: [
      { type: 2, text: 'os dois acolhem e cuidam. O 9 não espera ser notado; o 2 sabe o quanto fez e sente quando ninguém agradece.' },
      { type: 5, text: 'os dois gostam de ficar no seu canto. O 9 pensa em linhas gerais e confia nas pessoas; o 5 vai ao detalhe, questiona e mantém distância.' },
      { type: 4, text: 'os dois podem parecer distantes e sensíveis. O 9 se afasta do sentimento ruim; o 4 fica com ele até entender.' },
    ],
    contratipo: {
      inst: 'so',
      text: 'É o 9 que não para. Trabalha muito pelo grupo, anima todo mundo e esconde o cansaço, enquanto a própria vida espera. Costuma ser confundido com o 3 ou com o 2.',
    },
    divergencia:
      'O Enneagram Institute fala de alguém que foge da tensão por ideias que confortam e até por uma paz espiritual apressada. A academia Chestnut-Paes descreve um 9 de autopreservação bem concreto, mais ligado à comida, ao sono e à rotina do que a ideias.',
  },
};

export interface InstintoEneagrama {
  sinais: string[];
  confunde: string[];
  divergencia: string;
}

export const INSTINTOS_ENEAGRAMA: Record<Instinct, InstintoEneagrama> = {
  sp: {
    sinais: [
      'Repara se está frio, se a cadeira é ruim e a que horas vai ter comida.',
      'Sabe quanto tem na conta e o que falta na despensa.',
      'Sai de casa com casaco, água e carregador.',
      'Vai embora da festa quando o corpo pede.',
      'Sente falta da rotina quando a semana foge do normal.',
    ],
    confunde: [
      'Com frieza: quem tem este instinto em primeiro lugar pode mostrar menos emoção e ser menos espontâneo do que outras pessoas do mesmo tipo.',
      'Com o tipo 6 ou o tipo 1: cuidar de segurança é o assunto do instinto; duvidar de tudo ou se cobrar perfeição é assunto do tipo.',
      'Com o tipo 5: os dois podem ser caseiros, mas aqui a casa serve para o conforto, e não para se proteger das pessoas.',
    ],
    divergencia:
      'Para Riso e Hudson, este instinto aparece de modo parecido em qualquer tipo. Para Naranjo e Chestnut, ele se funde com o tipo e muda de cara: no 2, vira vontade de ser cuidado; no 4, vira resistência silenciosa.',
  },
  so: {
    sinais: [
      'Percebe quem ficou de fora da conversa e quem manda no grupo.',
      'Acompanha as novidades da turma, da área ou da comunidade.',
      'Pensa em como uma atitude vai ser vista antes de tomar.',
      'Entra em associação, causa, comissão ou grupo de mensagem.',
      'Lembra de como as pessoas se conhecem entre si.',
    ],
    confunde: [
      'Com ser extrovertido: dá para ser tímido, falar pouco e ainda assim passar o dia de olho no lugar de cada um no grupo.',
      'Com o tipo 2 ou o tipo 3: querer pertencer é assunto do instinto; querer ser necessário ou admirado é assunto do tipo.',
      'Com gostar de todo mundo: a atenção vai para o grupo e seus papéis, o que inclui criticar o grupo.',
    ],
    divergencia:
      'A Eclectic Energies diz que este instinto leva a se encaixar e a ser simpático. Na lista de Naranjo e Chestnut, isso depende do tipo: o 1 social, por exemplo, se põe como modelo e pouco se adapta.',
  },
  sx: {
    sinais: [
      'Prefere uma conversa intensa com uma pessoa a uma roda animada.',
      'Sente na hora se houve química, com gente, lugar ou assunto.',
      'Mergulha no que fascina e esquece horário, sono e dinheiro.',
      'Perde o interesse por aquilo que fica morno.',
      'Repara primeiro em quem tem presença marcante.',
    ],
    confunde: [
      'Com desejo sexual: o nome engana. O Sociotype lembra que o instinto fala de onde a atenção vai parar, e não de libido.',
      'Com o tipo 4: intensidade é assunto do instinto; sentir que falta algo em si é assunto do tipo.',
      'Com o tipo 8: este instinto deixa a pessoa mais acesa e menos presa a regras, mesmo que ela não queira mandar em nada.',
    ],
    divergencia:
      'Mario Sikora troca até o nome: em vez de atração, fala em transmitir, ou seja, causar impacto e chamar atenção. Ele também diz que só existem três ordens entre os instintos, enquanto Naranjo e Chestnut aceitam as seis.',
  },
};
