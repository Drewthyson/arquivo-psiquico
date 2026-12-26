import type { ApAspect } from '../../types';

// O que as páginas de Psicosofia dizem de cada área e de cada tipo, em palavras nossas.
// Retrato, áreas firmes e ponto sensível: a página de cada tipo no Best Socionics e as páginas de posição (ver `FONTES`).
// Os sinais são cenas nossas para traços que elas descrevem: nada de reaproveitar o exemplo de um site.
// A divergência aponta um ponto em que os textos lidos não combinam entre si.
// Ficam de fora os apelidos de gente famosa que as fontes usam e os trechos que ofendem.

export interface TipoPsicosofia {
  retrato: [string, string];
  sinais: string[];
  /** O que a 1ª e a 2ª posição fazem juntas. */
  firmes: string;
  /** A 3ª posição. */
  sensivel: string;
  divergencia: string;
}

export const TIPOS_PSICOSOFIA: Record<string, TipoPsicosofia> = {
  VLFE: {
    retrato: [
      'Decide rápido, organiza o próprio dia e gosta de sentir que está avançando. A energia puxa quem está por perto, e também cansa: ao lado desta pessoa, sossego é raro.',
      'Carinho, aqui, aparece mais em atitude do que em palavra. Numa crise, a cabeça fria vira o apoio de todo mundo.',
    ],
    sinais: [
      'Transforma uma ideia solta em lista de tarefas antes do fim da conversa.',
      'Defende o plano com três argumentos e pede o quarto a você.',
      'Troca de roupa duas vezes e ainda pergunta se está bom.',
      'Diante de alguém chorando, oferece uma solução.',
    ],
    firmes: 'A Vontade escolhe o destino e a Lógica explica o caminho. Convence bem porque sabe o que quer e aguenta perguntas.',
    sensivel: 'O corpo e a casa. A dúvida sobre a própria aparência e as próprias necessidades pode virar exagero: dieta dura, treino demais, cobrança de ordem até na casa dos outros.',
    divergencia: 'O Best Socionics descreve alguém pronto para explicar e discutir. Para o Psychosophy Library, a Vontade em 1ª posição endurece as outras áreas, e a Lógica parece mais fechada do que é.',
  },
  VLEF: {
    retrato: [
      'Parece a pessoa mais suave entre as de Vontade firme. A determinação não faz barulho, mas está lá: o rumo já foi escolhido, e dificilmente muda.',
      'Prefere poucas companhias e mede as pessoas por inteligência e firmeza. Gosta de fazer os outros pensarem e leva jeito para ensinar.',
    ],
    sinais: [
      'Responde a uma pergunta com outra, para você chegar lá.',
      'Muda de assunto quando perguntam como vai o coração.',
      'Dorme cedo porque amanhã tem algo importante a fazer.',
      'Segue com o plano em silêncio, mesmo depois de todo mundo discordar.',
    ],
    firmes: 'A Vontade dá a direção e a Lógica abre a conversa. Influencia mais por perguntas e ideias do que por ordens.',
    sensivel: 'Mostrar o que sente. Como isso custa, pode dar pouco valor à emoção dos outros ou se isolar antes que alguém comente a sua.',
    divergencia: 'O Best Socionics não combina nem consigo: na página da 2ª posição, a Lógica quer ouvir outros pontos de vista; no retrato deste tipo, a pessoa costuma achar que só a própria opinião está certa.',
  },
  VFLE: {
    retrato: [
      'Segue o próprio caminho e não se culpa por querer o que quer. Passa por gente séria demais, e a ironia só aparece para quem presta atenção.',
      'Protege quem está sob os seus cuidados e, em troca, espera que confiem no seu julgamento. Cuidar do corpo tem lugar fixo na rotina.',
    ],
    sinais: [
      'Chama os amigos para treinar e monta o treino de cada um.',
      'Ouve o debate inteiro e só comenta no caminho de casa.',
      'Resolve onde todos vão dormir sem abrir votação.',
      'Se encanta com uma teoria improvável só porque ela fecha bem.',
    ],
    firmes: 'A Vontade decide e a Física põe em prática. Inspira pelo exemplo: faz, mostra e chama os outros para fazer também.',
    sensivel: 'As ideias. Gosta de ouvir quem explica bem e monta a própria opinião aos poucos, sem pressa de defender em público o que ainda está em dúvida.',
    divergencia: 'No retrato do Best Socionics, a Lógica em 3ª posição é calma: muda de ideia sem sentir que errou. Nas páginas sobre as posições, dos dois sites, ela é justamente o ponto que dói.',
  },
  VFEL: {
    retrato: [
      'Junta muita energia com um lado fechado. Quando quer algo, vai atrás sem enxergar obstáculo; quando não consegue, se recolhe por um bom tempo.',
      'Precisa de movimento e cuida da aparência do próprio jeito, sem esperar aprovação. Com quem é de casa, relaxa e mostra o que sente.',
    ],
    sinais: [
      'Conserta a sua bicicleta em vez de dizer que sentiu saudade.',
      'Muda o cabelo sem avisar e sem perguntar o que acharam.',
      'Encerra a discussão com um “já decidi”.',
      'Fica sem jeito com um elogio e responde com um tapinha no ombro.',
    ],
    firmes: 'A Vontade aponta e o corpo vai junto. Prefere agir a conversar, e demonstra afeto com toque, comida e presente.',
    sensivel: 'A emoção. Quer se expressar e, ao mesmo tempo, manter o controle; daí sai um jeito meio travado, que melhora entre pessoas próximas. Rejeição pesa bastante.',
    divergencia: 'Para o Psychosophy Library, a Vontade em 1ª posição mantém as outras áreas sob controle firme. O retrato do Best Socionics mostra a emoção escapando em riso preso e gesto brusco.',
  },
  VELF: {
    retrato: [
      'Chama atenção sem fazer força e continua igual em qualquer ambiente. Convencer esta pessoa a mudar de plano é tarefa difícil.',
      'Costuma se envolver com arte e com o problema dos outros, e abraça causas grandes: há lugar para muita gente e exclusividade para ninguém.',
    ],
    sinais: [
      'Conta uma ida ao mercado como se fosse um filme.',
      'Compra a briga de alguém que conheceu ontem.',
      'Resolve estudar logo a matéria em que ia mal na escola.',
      'Ouve um palpite sobre a sua roupa, agradece e não troca nada.',
    ],
    firmes: 'A Vontade dá segurança e a Emoção contagia. Junta gente em volta de uma ideia pelo entusiasmo.',
    sensivel: 'O conhecimento. Admira quem raciocina bem, adora uma discussão e tende a valorizar só o que foi difícil de aprender, como uma prova para si.',
    divergencia: 'O Best Socionics mostra a Lógica em 3ª posição como paixão por aprender. O Psychosophy Library conta o outro lado: uma crítica nessa área pode derrubar até a disposição do corpo.',
  },
  VEFL: {
    retrato: [
      'Passa segurança e charme. Assume a frente com facilidade, gosta de ser o centro e lê rápido o humor de quem está por perto.',
      'Os planos são grandes e ficam guardados: decide sem consultar. De longe, pode parecer alguém inalcançável.',
    ],
    sinais: [
      'Muda o clima da mesa com um comentário em voz baixa.',
      'Volta para casa por causa de uma mancha na camisa.',
      'Conta a novidade só depois que deu certo.',
      'Pergunta antes de abraçar e espera o mesmo de você.',
    ],
    firmes: 'A Vontade conduz e a Emoção seduz. Leva as pessoas com leveza, sem que elas percebam a mão no volante.',
    sensivel: 'O corpo e o conforto. Repara em cada detalhe da aparência, da comida e do lugar. Quer opinião sobre isso, desde que venha com delicadeza.',
    divergencia: 'O Best Socionics descreve carinho e gosto pelo contato físico. No Psychosophy Library, a Vontade em 1ª posição faz o cuidado com o corpo dos outros vir mais de um princípio do que do coração.',
  },
  LVEF: {
    retrato: [
      'Só dá opinião sobre o que conhece. Quando fala, fala pouco e com precisão; quando não sabe, avisa.',
      'É gente de trato fácil e com alguma timidez, que gosta de combinar planos em grupo pequeno e de saber o que cada um quer.',
    ],
    sinais: [
      'Diz “preciso ver isso melhor” numa mesa em que todos têm palpite.',
      'Ensaia um elogio e acaba mandando por mensagem.',
      'Combina a caminhada com alguém, porque por conta própria não iria.',
      'Numa reunião, pergunta o que falta para cada um topar.',
    ],
    firmes: 'A Lógica dá a certeza e a Vontade busca acordo. Convence aos poucos, com ideia clara e conversa sobre o que cada um quer.',
    sensivel: 'A reação dos outros. Dizer o que pensa é fácil; difícil é lidar com a cara que fazem ao ouvir. Se falta apoio, tende a se afastar e a explicar a distância como teimosia alheia.',
    divergencia: 'Para o Psychosophy Library, a Vontade em 2ª posição alivia o ponto sensível. No retrato do Best Socionics, a falta de apoio emocional ainda pesa a ponto de encerrar uma relação.',
  },
  LVFE: {
    retrato: [
      'Passa calma e uma certa distância. Em vez de consolo, oferece saída para o problema, e costuma ter voz ativa no seu meio.',
      'Conhece gente boa em cada assunto e sabe a quem recorrer. Também gosta de apoiar quem está começando.',
    ],
    sinais: [
      'Indica “a pessoa certa” para qualquer conserto.',
      'Continua comendo em paz enquanto a mesa discute.',
      'Leva marmita para não mudar o que come.',
      'Escuta uma opinião absurda, dá de ombros e segue.',
    ],
    firmes: 'A Lógica já tem uma visão pronta do mundo e a Vontade põe as pessoas em movimento. Não vê motivo para impor o que pensa: prefere fazer junto.',
    sensivel: 'Os hábitos do corpo e da casa. Tem costumes bem definidos e reage mal quando alguém tenta impor outros. Em compensação, gosta de dividir o que tem.',
    divergencia: 'O Psychosophy Library liga a Vontade em 2ª posição à aceitação dos outros. O Best Socionics faz um retrato mais frio: quem decepciona sai de vez da vida desta pessoa.',
  },
  LEVF: {
    retrato: [
      'Explica as coisas como quem lê um manual: é assim e pronto. Se não conhece o assunto, confia em quem conhece.',
      'Ao mesmo tempo, gosta de plateia, percebe o sentimento dos outros e sabe criar um clima. Por trás da imagem brilhante pode haver muita cobrança.',
    ],
    sinais: [
      'Abre a apresentação com uma piada e fecha com um dado.',
      'Pergunta “foi bom mesmo?” depois de todos elogiarem.',
      'Come o que estiver à mão, até alguém convidar para jantar direito.',
      'Estranha quando pedem para discutir o que já foi explicado.',
    ],
    firmes: 'A Lógica traz a certeza e a Emoção traz o público. Faz uma ideia seca parecer interessante.',
    sensivel: 'O próprio valor. Quer se destacar e provar importância; sem meta à vista, ou com uma meta longe demais, a dúvida aperta.',
    divergencia: 'Para o Psychosophy Library, a Vontade em 3ª posição pode espalhar insegurança por todas as áreas. O Best Socionics separa: a opinião é quase inabalável, e a dúvida fica no próprio valor.',
  },
  LEFV: {
    retrato: [
      'Tem um jeito macio e um fundo firme. Cede no que é pequeno, faz piada, às vezes ácida, e se dá bem com muita gente.',
      'Atrai pessoas sem esforço e responde com simpatia, o que algumas tomam por algo maior. Prefere uma vida boa agora a um grande plano distante.',
    ],
    sinais: [
      'Solta uma frase provocadora só para ver a cara das pessoas.',
      'Apaga uma foto de que todo mundo gostou.',
      'Concorda com o restaurante que escolherem.',
      'Faz amizade na fila do banco.',
    ],
    firmes: 'A Lógica dá segurança no que pensa e a Emoção espera reação. Quer menos um debate e mais um “não acredito que você disse isso”.',
    sensivel: 'A aparência. Um defeito pequeno parece enorme, e um elogio, mesmo dito por educação, é levado a sério.',
    divergencia: 'O Psychosophy Library diz que a Vontade em 4ª posição deixa as outras áreas correrem sem complicação. O Best Socionics descreve neste tipo uma dúvida sem fim sobre a aparência.',
  },
  LFVE: {
    retrato: [
      'Tem opinião formada e não sente falta de que concordem. Explica de modo simples, foge do debate e vai montando sem pressa a própria visão do mundo.',
      'É uma pessoa ativa, de corpo disposto. Quando dorme ou come mal, o humor vai junto.',
    ],
    sinais: [
      'Responde “é assim” e volta ao que estava fazendo.',
      'Sobe de escada e estranha quem espera o elevador.',
      'Desanima quando a promoção vai para outra pessoa.',
      'Deixa a conversa difícil para depois do almoço.',
    ],
    firmes: 'A Lógica e a Física formam alguém prático e seguro: sabe o que pensa e confia na própria força.',
    sensivel: 'O reconhecimento. Quer ocupar um lugar de destaque, e a autoestima sobe e desce com cada resultado. Um tropeço, ou o sucesso alheio, pode tirar a vontade de continuar.',
    divergencia: 'O Best Socionics descreve alguém que quase não se apega. O Psychosophy Library avisa que a 4ª posição mostra a importância que a área tem, e não uma falta: Emoção em 4ª não é o mesmo que insensibilidade.',
  },
  LFEV: {
    retrato: [
      'De longe, parece uma pessoa reservada e um pouco misteriosa; de perto, é calorosa. Junta romantismo e pé no chão sem ver contradição.',
      'Guarda opiniões firmes e não gosta de discutir a própria visão das coisas. Vive melhor com gente por perto; no isolamento, perde o ânimo.',
    ],
    sinais: [
      'Fica em silêncio na festa e abraça forte na despedida.',
      'Troca de assunto quando a conversa vira debate.',
      'Adia a matrícula no curso até um amigo ir junto.',
      'Percebe que você cortou o cabelo e que não está bem.',
    ],
    firmes: 'A Lógica sabe o que pensa e a Física cuida. Dá segurança a quem ama com presença, toque e atenção às coisas concretas.',
    sensivel: 'O afeto. Precisa de conversa de verdade e de sinais de carinho; quando isso falta, desanima rápido. Quando há amor, sobra energia para criar e sair.',
    divergencia: 'O Best Socionics diz que, numa crise, a Vontade em 4ª posição fica à espera de quem decida. O Psychosophy Library traz o relato contrário, usando este tipo como exemplo: no aperto, a pessoa age com firmeza e coragem.',
  },
  EVLF: {
    retrato: [
      'Vive com intensidade o que sente, mas não despeja nos outros. Diante de quem sofre, prefere ajudar a sair do lugar a ouvir a mesma queixa muitas vezes.',
      'Tem curiosidade por quase tudo e se contenta com pouco. Trata chefe, cliente e vizinho de igual para igual.',
    ],
    sinais: [
      'Passa uma tarde aprendendo como funciona uma padaria, só por gosto.',
      'Oferece companhia para o primeiro passo em vez de pena.',
      'Assume a parte de um colega e esquece a própria folga.',
      'Só nota o tênis furado quando chove.',
    ],
    firmes: 'A Emoção dá calor e a Vontade chama para agir. Encoraja: mostra que dá para tentar e ajuda a começar.',
    sensivel: 'O conhecimento. Cada coisa nova dá alegria, e a vontade de entender é grande. Por isso mesmo, a dúvida sobre saber o bastante costuma voltar.',
    divergencia: 'O Psychosophy Library associa a Vontade em 2ª posição a uma rara paz consigo. O Best Socionics põe neste tipo uma culpa forte, que faz a pessoa chamar o próprio descanso de preguiça.',
  },
  EVFL: {
    retrato: [
      'É uma pessoa calma e sociável, que evita drama e não cria problema onde não há. Gosta de rir, de falar da vida e de uma boa fofoca.',
      'Tem olho para o que é bonito e vai arrumando o próprio mundo aos poucos: casa, amigos, trabalho. Mais do que a chegada, aproveita o caminho.',
    ],
    sinais: [
      'Muda um vaso de lugar três vezes até gostar.',
      'Repara na luz da tarde e faz todo mundo olhar.',
      'Transforma a faxina em desafio, com música.',
      'Perde o interesse quando o papo vira política internacional.',
    ],
    firmes: 'A Emoção dá o tom e a Vontade aproxima. Leva as pessoas para um convívio leve, com um pouco de insistência.',
    sensivel: 'O conforto e a beleza em volta. Tem muitas exigências com a casa e com os detalhes, e quem olha de fora pode achar que é implicância.',
    divergencia: 'O Best Socionics chama este tipo de harmonioso e sem complexos, mas a página do mesmo site sobre a Física em 3ª posição fala em insegurança com o corpo e a aparência.',
  },
  ELVF: {
    retrato: [
      'Sente tudo com força e deixa transparecer: dá para saber o humor pelo rosto. Pode falar por horas do que viu, do que sentiu e do que pensa.',
      'Sabe muito dos assuntos que ama e argumenta bem sobre eles. Já a pergunta “o que você quer?” costuma travar.',
    ],
    sinais: [
      'Manda um áudio de sete minutos sobre o pôr do sol.',
      'Fica entre dois filmes até a hora de dormir.',
      'Ganha a discussão e depois não sabe se era isso que queria.',
      'Descobre às quatro da tarde que não almoçou.',
    ],
    firmes: 'A Emoção traz o assunto e a Lógica dá forma. Fala bem do que sente e convence com paixão e argumento.',
    sensivel: 'O próprio querer. Escolher é difícil, do almoço à profissão, e dizer que um desejo foi ignorado também. Aí a emoção sobe de volume para avisar.',
    divergencia: 'Para o Best Socionics, o maior forte deste tipo é falar e argumentar, assunto da 2ª posição. Para o Psychosophy Library, o lado mais forte de alguém é o da 1ª, que aqui é a Emoção.',
  },
  ELFV: {
    retrato: [
      'Mora um pouco num mundo imaginado, mais bonito que o de fora. A sensibilidade é delicada, e a tristeza não costuma durar muito.',
      'Gosta de olhar as coisas por um ângulo inesperado e de conversar sobre isso. Fica bem em companhia e também só consigo.',
    ],
    sinais: [
      'Desenha no guardanapo enquanto explica uma ideia.',
      'Muda de caminho para passar pela praça com árvores.',
      'Conta há anos o mesmo plano e espera a hora certa.',
      'Sai da sala quando o filme fica violento.',
    ],
    firmes: 'A Emoção imagina e a Lógica comenta. Das duas sai uma conversa criativa, cheia de comparações.',
    sensivel: 'O lado concreto da vida. Precisa de alguém que ajude a pôr o sonho de pé e sofre diante de qualquer violência.',
    divergencia: 'O Psychosophy Library descreve um camaleão, que toma o jeito de quem está por perto. O Best Socionics descreve alguém com um mundo próprio, que se separa dos outros quando quer.',
  },
  EFVL: {
    retrato: [
      'Chama atenção, e é difícil ficar indiferente: há quem admire e quem se irrite. Os sentimentos acendem depressa e passam depressa.',
      'Gosta de movimento, de se arrumar e de dar palpite no visual dos outros. Fala pouco de teoria e respeita quem diz muito em poucas palavras.',
    ],
    sinais: [
      'Briga às três e às quatro já está rindo.',
      'Avisa que a sua camisa não combina com a calça.',
      'Posta o resultado da corrida antes de tomar água.',
      'Fecha a cara quando a brincadeira é na frente de todos.',
    ],
    firmes: 'A Emoção explode e a Física acompanha: dança, esporte, estilo. É uma presença que se nota pelo corpo.',
    sensivel: 'O orgulho. Mostrar do que é capaz importa muito, e uma cutucada em público fere, mesmo que passe logo.',
    divergencia: 'O Best Socionics diz que este tipo liga pouco para a opinião alheia e, na mesma página, que se magoa fácil em público. O Psychosophy Library descreve a Vontade em 3ª posição como a que imita a firmeza da 1ª.',
  },
  EFLV: {
    retrato: [
      'É uma pessoa alegre, aberta e direta. Quando algo incomoda, diz na hora e em voz alta; quando gosta, elogia do mesmo jeito.',
      'Procura beleza em gente, lugar e objeto, e tem um gosto próprio que não segue a moda. Prefere conversa boa a disputa.',
    ],
    sinais: [
      'Elogia o casaco de alguém que nem conhece, no ônibus.',
      'Volta da palestra contando tudo para quem não foi.',
      'Diz “isso me chateou” e, dois minutos depois, oferece bolo.',
      'Só continua na aula de dança se você for junto.',
    ],
    firmes: 'A Emoção contagia e a Física enfeita a vida. Deixa o ambiente mais vivo e quem está perto mais à vontade.',
    sensivel: 'A inteligência. Aprender é um prazer, mas duvida da própria cabeça, mesmo quando chega a conclusões originais.',
    divergencia: 'O Psychosophy Library diz que a 3ª posição traz inveja de quem se sai bem naquela área. O Best Socionics diz que este tipo admira gente inteligente sem inveja nenhuma.',
  },
  FVLE: {
    retrato: [
      'Passa a impressão de chão firme, e as pessoas confiam logo. Gosta de comida boa, conversa boa e livro bom, com medida.',
      'Acredita que dá para chegar aonde quer sem pisar em ninguém, e até ajudando. Por isso às vezes parece não ter ambição.',
    ],
    sinais: [
      'Faz um café caprichado antes de falar de problema.',
      'Pergunta para que serve a vida no meio do churrasco.',
      'Divide a tarefa do grupo pelo que cada um gosta de fazer.',
      'Para de ajudar quando percebe que virou abuso.',
    ],
    firmes: 'A Física dá base e a Vontade coopera. Cuida de si e dos outros sem perder de vista o que quer.',
    sensivel: 'As grandes perguntas. Volta ao sentido da vida, ao destino e a como tudo funciona, com jeito de quem ainda está aprendendo.',
    divergencia: 'O Best Socionics considera a Lógica a área que menos dói na 3ª posição. O Psychosophy Library vê defesa: este tipo diminuiria o valor das ideias e exaltaria a experiência de viver.',
  },
  FVEL: {
    retrato: [
      'É uma pessoa simples, pé no chão e diplomática. Critica pouco e incentiva bastante, e tem um cuidado forte com o que considera seu: coisas, hábitos, pessoas.',
      'Naquilo de que entende menos, pergunta a quem sabe, sem vergonha. Já no que considera princípio, dificilmente muda.',
    ],
    sinais: [
      'Convence você a viajar e já separa a mala.',
      'Tem a sua cadeira na cozinha e nota quando alguém senta nela.',
      'Recebe uma resposta curta e passa a tarde pensando se incomodou.',
      'Liga para o amigo que entende de imposto em vez de ler a regra.',
    ],
    firmes: 'A Física garante o chão e a Vontade anima. Propõe, negocia e dá o empurrão que faltava.',
    sensivel: 'O acolhimento. Percebe com finura a emoção alheia e fala pouco da sua. Se acha que não gostam dela num lugar, até a segurança com as coisas da casa balança.',
    divergencia: 'O Best Socionics conta que esta pessoa pode ler um “não” como falta de vontade e insistir. O Psychosophy Library descreve a Vontade em 2ª posição como a que melhor aceita os outros.',
  },
  FLVE: {
    retrato: [
      'Observa mais do que aparece. Fala baixo, anda sem pressa e guarda a ambição para si, mas entende bem o que está em jogo em cada relação.',
      'Demora a confiar. Com quem é de casa, cuida e garante o que falta; com quem é de fora, mantém distância e uma ironia seca.',
    ],
    sinais: [
      'Sabe quem decide de verdade naquela reunião.',
      'Lembra, anos depois, quem fez pouco do seu trabalho.',
      'Faz a piada mais ácida sem mudar o tom de voz.',
      'Enche a geladeira da família e não comenta.',
    ],
    firmes: 'A Física quer garantia e a Lógica calcula. Enxerga longe, monta estratégia e raramente gasta energia à toa.',
    sensivel: 'O lugar que ocupa. Qualquer ar de superioridade incomoda, e uma ofensa demora a passar. Relaxa com gente sincera, que não está competindo.',
    divergencia: 'O Best Socionics faz aqui o seu retrato mais duro e fala em gosto pelo poder; deixamos de fora o que ofende. O Psychosophy Library lembra que a posição de uma área diz quanto ela importa, e não a qualidade da pessoa.',
  },
  FLEV: {
    retrato: [
      'Gosta da vida boa sem pensar muito nisso. Numa fase difícil, volta para o básico, comer bem e descansar, e com isso a cabeça clareia.',
      'Raciocinar é um dos seus prazeres: explica com paciência, provoca com humor leve e dá espaço a quem ainda está em dúvida.',
    ],
    sinais: [
      'Explica o jogo pela terceira vez sem mudar o tom.',
      'Cumprimenta o cachorro antes da visita.',
      'Relê a mensagem enviada, com medo de ter soado fria.',
      'Diz “por mim, tanto faz” e fala sério.',
    ],
    firmes: 'A Física dá tranquilidade e a Lógica brinca com as ideias. Conversa sem pressa e faz assunto complicado parecer simples.',
    sensivel: 'A aceitação. Fica na dúvida se incomoda, se agrada, se o riso saiu estranho. A ironia pode servir de escudo; um ambiente acolhedor desarma.',
    divergencia: 'No Best Socionics, este tipo trata todas as pessoas como iguais. O Psychosophy Library traz um trecho em que a Vontade em 4ª posição vê o mundo em dois degraus e se põe no de baixo.',
  },
  FEVL: {
    retrato: [
      'Sabe aproveitar: uma boa cadeira, uma roupa bonita, um almoço longo. Casa arrumada ou bagunçada tanto faz, desde que agrade.',
      'Em grupo, levanta o astral e gosta da atenção. Tem muitos planos e procura apoio para eles, porque o primeiro obstáculo pode desanimar.',
    ],
    sinais: [
      'Imita o chefe e faz a sala inteira rir.',
      'Pede a sua opinião sobre um plano que já escolheu.',
      'Desconversa com uma piada quando cobram a decisão.',
      'Dá a conclusão e, se pedem o motivo, diz “confia”.',
    ],
    firmes: 'A Física desfruta e a Emoção espalha. É uma presença calorosa, que convida os outros a aproveitar também.',
    sensivel: 'As conquistas. Compara o que fez com o que os outros fizeram, e perder essa conta machuca. Aí se apoia no que é seguro: o conforto e as coisas concretas.',
    divergencia: 'Para o Best Socionics, a Emoção em 2ª posição alivia a dúvida: a pessoa brinca e segue. Para o Psychosophy Library, a Vontade em 3ª deixa o conjunto inseguro ou faz a pessoa se agarrar à 1ª posição.',
  },
  FELV: {
    retrato: [
      'Gosta de festa, de prazer e de liberdade. Fica à vontade em qualquer grupo, tem charme e costuma ter gente em volta.',
      'Sofre de verdade numa briga, mas se recupera rápido. A preguiça é conhecida; a vontade de ter uma vida boa é o que a vence.',
    ],
    sinais: [
      'Chega à festa e em dez minutos já formou uma roda.',
      'Chora o fim do namoro e, no sábado, aceita o convite para dançar.',
      'Dá um palpite certeiro sobre alguém, e a mesa se surpreende.',
      'Só levanta do sofá quando o motivo é bom.',
    ],
    firmes: 'A Física busca prazer e a Emoção encanta. Com as duas, leva jeito para dança, música e tudo o que mexe com o corpo e o público.',
    sensivel: 'A fama de quem não pensa muito. As pessoas se espantam com o quanto ela entende de gente, e numa discussão a confiança na própria ideia pode fugir.',
    divergencia: 'O Psychosophy Library diz que a Vontade em 4ª posição aceita as decisões tomadas por ela. O Best Socionics descreve alguém que vive como quer, e os outros que se acostumem.',
  },
};

export interface AreaPsicosofia {
  /** O que a área reúne. */
  reune: string;
  /** Uma cena nossa para cada posição, da 1ª à 4ª. */
  sinais: [string, string, string, string];
  divergencia: string[];
}

export const AREAS_PSICOSOFIA: Record<ApAspect, AreaPsicosofia> = {
  V: {
    reune: 'Querer, escolher, insistir e assumir responsabilidade. Entra aqui como você decide, se busca conselho, como lida com quem manda e quanto confia no próprio valor.',
    sinais: [
      'Avisa que vai, em vez de perguntar se pode.',
      'Fica meia hora ajudando um amigo a escolher entre dois empregos.',
      'Diz “tanto faz” e se chateia com o que escolheram.',
      'Entra no carro e só depois pergunta para onde vão.',
    ],
    divergencia: [
      'O Psychosophy Library põe a Vontade acima das outras: a posição dela mudaria o jeito de todas. O Best Socionics trata as quatro áreas do mesmo modo.',
      'Também não combinam sobre a 4ª posição numa crise. Para o Best Socionics, a pessoa fica à espera de uma ordem; o Psychosophy Library traz o relato de que ela age com firmeza.',
    ],
  },
  L: {
    reune: 'Formar opinião, explicar, discutir e aprender. Entra aqui se você confia nas suas conclusões, se muda de ideia diante de um fato novo e quando recorre a quem entende.',
    sinais: [
      'Dá a resposta em uma frase e volta ao livro.',
      'Defende o lado contrário só para a conversa render.',
      'Refaz a pergunta três vezes antes de mandar, para não parecer que não entendeu.',
      'Fica com a explicação do primeiro vídeo que parece sério.',
    ],
    divergencia: [
      'Na 1ª posição, o Best Socionics descreve alguém que larga a discussão e segue. O livro de Afanasyev, citado no Psychosophy Library, fala em discutir até vencer, e o próprio site avisa que há exagero aí.',
      'Na 4ª, o Best Socionics descreve pouca vontade de pensar. O Psychosophy Library discorda: a posição mostra quanto a área importa, e há bons matemáticos com a Lógica em 4ª.',
    ],
  },
  E: {
    reune: 'Sentir, mostrar o que sente, perceber o humor dos outros e gostar de arte. Entra aqui o quanto o seu humor depende de quem está por perto.',
    sinais: [
      'Todo mundo sabe como foi o seu dia pela cara com que chega.',
      'Percebe a tristeza de alguém e em cinco minutos arranca um riso.',
      'Escreve “estou com saudade”, apaga e manda uma figurinha.',
      'Chega sem humor definido e sai rindo, porque a turma estava rindo.',
    ],
    divergencia: [
      'Segundo o Psychosophy Library, a Psicosofia original trata do que se sente e de como se mostra. A Attitudinal Psyche põe também nesta área a opinião sobre o que é bonito, feio, certo ou errado.',
    ],
  },
  F: {
    reune: 'Corpo, comida, saúde, casa, dinheiro e aparência. Entra aqui o quanto você cuida disso, o quanto aproveita e como reage a palpites.',
    sinais: [
      'Escolhe o prato em dez segundos e não troca por sugestão.',
      'Serve todo mundo antes e pergunta se está bom de sal.',
      'Explica por que comprou o sapato antes que alguém comente o preço.',
      'Dorme em qualquer sofá e veste a blusa que estiver por cima.',
    ],
    divergencia: [
      'Segundo o Psychosophy Library, na Psicosofia original quem tem a Física em 3ª posição sente muito o sofrimento físico dos outros. Na Attitudinal Psyche, a mesma posição aparece mais voltada para si.',
    ],
  },
};
