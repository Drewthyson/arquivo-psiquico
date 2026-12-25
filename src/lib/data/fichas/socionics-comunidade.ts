// O que a comunidade diz de cada tipo da Sociônica, em palavras nossas.
// Retrato e sinais: perfis de Filatova e Gulenko; subtipos: Meged e Ovcharov (ver `FONTES`).
// A divergência aponta um ponto em que os perfis lidos não combinam entre si.

export interface TipoComunidade {
  retrato: string[];
  sinais: string[];
  divergencia: string;
  /** Subtipo que reforça a função Base e o que reforça a Criativa. */
  subtipos: [string, string];
}

export const TIPOS_COMUNIDADE: Record<string, TipoComunidade> = {
  ILE: {
    retrato: [
      'Enxerga o mundo como um conjunto de enigmas com saídas ainda não exploradas. O interesse acende de uma vez, leva a um mergulho num assunto novo e esfria quando a ideia deixa de prometer algo. Costuma ver também o que os outros poderiam fazer e ainda não fazem, e empurra as pessoas nessa direção.',
      'Diante de um problema, procura primeiro a regra geral que explica o caso e só depois a resposta. Compara sistemas, junta peças de áreas distantes e gosta de uma explicação única para coisas que pareciam soltas. O detalhe minucioso e a rotina ficam para trás.',
    ],
    sinais: [
      'Tem interesses demais, muitos sem ligação com o trabalho.',
      'Perde objetos pequenos e se desliga no meio de uma conversa.',
      'Reage com força a horário rígido e a regra que não entende.',
      'Trata quase todo mundo com a mesma informalidade, mesmo quem acabou de conhecer.',
      'Precisa de agitação emocional de tempos em tempos; na mesmice, o humor cai.',
    ],
    divergencia:
      'Filatova diz que o interesse some assim que o assunto deixa de prometer e que um fracasso abala pouco. Já Meged e Ovcharov descrevem, no subtipo intuitivo, alguém paciente com os próprios projetos que, quando o interesse é real, vai até o fim apesar da distração.',
    subtipos: [
      'ar distante e curioso, muita leitura e gosto por novidade. É brando no trato, mas firme quando quer algo, e demora a mostrar o que sente.',
      'análise crítica de teorias antigas e projetos bem montados a partir de ideias vagas. Tende a impor o próprio ponto de vista e a trocar de atividade.',
    ],
  },
  SEI: {
    retrato: [
      'Guia-se pelo próprio estado: como o corpo está, se o lugar é agradável, se a comida é boa, se a roupa é confortável. Percebe sinais mínimos de cansaço ou mal-estar nos outros e confia mais na própria sensação do que na opinião de uma autoridade.',
      'O bem-estar é para ser dividido. Arruma a mesa, escolhe cores, conta uma história engraçada e deixa o ambiente leve. Em grupo, costuma ficar no meio-termo: evita disputas, dá-se bem com pessoas muito diferentes e foge de quem vive com pressa.',
    ],
    sinais: [
      'Trabalha no próprio ritmo e rende conforme o humor.',
      'Prefere resolver assuntos de trabalho numa conversa informal.',
      'Lembra aniversários e datas de quem está por perto.',
      'Esconde os próprios problemas atrás do bom humor.',
      'Só promete aquilo que acredita que vai cumprir.',
    ],
    divergencia:
      'Para Filatova, este tipo prefere não se meter na vida dos outros com conselhos: cada um que cuide do próprio bem-estar. Já Gulenko conta que ele gosta de aconselhar os outros a se mexer e a conseguir as coisas com o próprio esforço.',
    subtipos: [
      'atenção ao conforto alheio, desconfiança de exagero e hesitação antes de começar algo novo, por medo de errar.',
      'alma da festa: elogia com facilidade, faz graça e desfaz o clima ruim antes que ele vire briga.',
    ],
  },
  ESE: {
    retrato: [
      'Vive as coisas em voz alta. Uma compra pequena, uma folga ou um encontro viram motivo de entusiasmo, e esse entusiasmo se espalha por quem está perto. O contato com as pessoas repõe a energia, e ficar sem ele pesa.',
      'O carinho aparece em gestos concretos: presente, comida, casa arrumada, ajuda na hora em que alguém precisa. Organiza festas e encontros, puxa os mais quietos para a conversa e se magoa quando o esforço passa sem ser notado.',
    ],
    sinais: [
      'Conta com detalhes o que viveu e quem encontrou.',
      'Assume tarefas demais e termina correndo, em cima da hora.',
      'Espera que tudo dê certo e sente muito quando não dá.',
      'Repara em modos e aparência e tem gosto exigente.',
      'Larga o que está fazendo para atender a um pedido de ajuda.',
    ],
    divergencia:
      'Filatova descreve alguém que foge de qualquer conflito e que, nos dias ruins, se recolhe para sofrer longe dos outros. Gulenko descreve um gênio forte: a irritação sobe rápido, aparece na frente de todos e passa com a mesma rapidez.',
    subtipos: [
      'otimismo, muita conversa e agenda cheia de programas. Indigna-se com quem é cínico ou se acha superior.',
      'cortesia, bom gosto e cuidado prático com os mais frágeis. Faz surpresas e insiste quando tem certeza de estar com a razão.',
    ],
  },
  LII: {
    retrato: [
      'Procura as leis por trás do que acontece. Reúne informação, monta um modelo na cabeça e passa a usá-lo para entender o resto. Um princípio aceito vira guia, mesmo contra a opinião do grupo, e só cai quando a própria pessoa se convence do erro.',
      'Tem facilidade para separar o principal do secundário e explicar um assunto difícil com poucas palavras. Contradição e desordem incomodam. No trato pessoal, mantém distância e, quanto mais gosta de alguém, menos deixa isso aparecer.',
    ],
    sinais: [
      'Tem um interesse central e se aprofunda nele por anos.',
      'Conversa bastante sobre o que interessa e quase nada sobre o resto.',
      'Vive bem com pouco conforto e se cansa com tarefas domésticas.',
      'Ignora em silêncio uma regra que considera sem sentido.',
      'Aceita modos de vida diferentes, mas não cede a pressão.',
    ],
    divergencia:
      'Em Filatova, a conclusão nasce da análise: observar, organizar e chegar a leis gerais. Gulenko inverte a ordem e diz que as ideias chegam por palpite; a lógica entraria depois, só para dar forma ao que já foi intuído.',
    subtipos: [
      'classificações, precisão e cautela com ideia nova até poder conferir. Põe o trabalho acima do conforto e fala de modo direto.',
      'imaginação, curiosidade por áreas vizinhas e entusiasmo em debate. Cansa-se da rotina com mais facilidade.',
    ],
  },
  SLE: {
    retrato: [
      'Lê depressa quem tem força, quem cede e onde está o obstáculo. Prefere agir a refletir, decide com informação incompleta e se ajusta no caminho. A dificuldade dá energia; a calmaria tira.',
      'A ação tem cálculo. Compara planos, escolhe o caminho mais curto até o resultado e distribui papéis para cada pessoa. Fora da disputa, o chão fica menos firme: tem dúvida sobre o que os outros sentem e sobre o que vem depois.',
    ],
    sinais: [
      'Testa as pessoas na prática antes de confiar nelas.',
      'Explica com exemplos simples e quer a palavra final.',
      'Dá ordens com naturalidade e se irrita ao recebê-las.',
      'Repara primeiro no defeito e só depois na qualidade.',
      'Desanima quando não há nada para vencer.',
    ],
    divergencia:
      'Filatova insiste na pressão direta: tomar a frente, não ceder a iniciativa, dobrar a resistência. Gulenko desenha um jogador de xadrez, que aceita acordo provisório, contorna o obstáculo e muitas vezes lidera dos bastidores.',
    subtipos: [
      'energia, charme e gosto por competição. O tédio é o pior inimigo, e escolher o próximo alvo pode demorar.',
      'autocontrole, fala medida e preferência por fonte oficial. Desconfia de teoria sem teste e pesa as chances antes de arriscar.',
    ],
  },
  IEI: {
    retrato: [
      'O pensamento anda para a frente e para trás no tempo. Capta tendências, pressente mudanças e percebe quando a hora chegou, embora muitas vezes não saiba explicar por quê. As imagens de dentro costumam ser mais atraentes que o dia a dia.',
      'Lê o humor das pessoas e escolhe o momento e o tom para falar com elas. Consola, faz graça, aproxima quem brigou e assume a culpa para encerrar um desentendimento. Sem um empurrão de fora, adia o que é prático.',
    ],
    sinais: [
      'Deixa para amanhã como se houvesse tempo de sobra.',
      'Sabe fazer um pedido de um jeito difícil de recusar.',
      'Cuida da aparência e percebe o efeito que ela causa.',
      'Gasta por impulso com o que agrada e perde a conta do dinheiro.',
      'Esconde preocupação atrás de um sorriso.',
    ],
    divergencia:
      'Filatova destaca a fuga: a realidade parece dura demais, e a pessoa se abriga nas próprias imagens. Para Gulenko, os pressentimentos ajudam a sobreviver nas piores situações, e no aperto este tipo fica frio e se recompõe.',
    subtipos: [
      'sonho, delicadeza e memória rica em cenas. Hesita na hora de falar ou decidir e costuma apostar que o futuro será melhor.',
      'charme e espontaneidade com desconhecidos, humor inesperado e contatos bem cuidados. Afasta-se quando o afeto não é correspondido.',
    ],
  },
  EIE: {
    retrato: [
      'Sente que a vida vale quando há emoção de verdade. Passa do entusiasmo à indignação, conduz o clima de um grupo e percebe mudanças pequenas no humor dos outros. A expressão é ampla: gesto, voz, silêncio, tudo comunica.',
      'Tem ouvido para o rumo das coisas. Pressente o perigo, avisa os demais e prepara saídas. Interessa-se por destino, sentido da vida e ideais elevados, e usa essa visão para mobilizar pessoas, deixando a parte prática para elas.',
    ],
    sinais: [
      'Alterna drama e comédia na mesma conversa.',
      'Nota quando a fala de alguém não combina com o que a pessoa faz.',
      'Demora para decidir e, depois de decidir, não olha para trás.',
      'Esquece de comer e de descansar quando algo empolga.',
      'Desconfia de elogio, mas depende da opinião dos outros.',
    ],
    divergencia:
      'Filatova diz que este tipo precisa de contato todos os dias e trata quem está por perto como plateia. Gulenko fala de alguém que gosta de ficar só para pensar na vida e que, entre desconhecidos, se comporta com calma e reserva.',
    subtipos: [
      'mudanças de humor, reflexão moral e cautela. Dramatiza os riscos para proteger as pessoas.',
      'senso de oportunidade, boa oratória e projetos grandes. Às vezes superestima o que consegue dar conta.',
    ],
  },
  LSI: {
    retrato: [
      'Acredita que as coisas funcionam quando há um sistema claro e as pessoas o respeitam. Estuda um assunto a fundo, separa em categorias, fixa regras e segue o combinado. Prefere o problema concreto à hipótese.',
      'Junta à ordem uma dose de força. Cumpre, cobra que os outros cumpram e aguenta situação difícil sem reclamar. É alguém com quem se pode contar, educado em público e mais seco na intimidade.',
    ],
    sinais: [
      'Prepara tudo com antecedência e não gosta de improviso.',
      'Defende o que pensa com fatos que foi juntando.',
      'Incomoda-se quando mexem nas suas coisas sem pedir.',
      'Explica o próprio entendimento com calma e bastante detalhe.',
      'Perde a confiança em alguém e demora muito para devolvê-la.',
    ],
    divergencia:
      'Em Filatova, a hierarquia vira disputa: cair de posição é inaceitável, e discordar pode soar como desafio. Para Gulenko, o traço mais fácil de reconhecer é outro: a boa adaptação ao lugar que a pessoa ocupa na hierarquia.',
    subtipos: [
      'resistência silenciosa, paciência e desconforto com mudança. As dúvidas ficam por dentro e pouco mexem no rumo.',
      'persistência, iniciativa em crise e segurança nas próprias opiniões. Reage mal a objeção e pode pressionar.',
    ],
  },
  SEE: {
    retrato: [
      'Ocupa espaço. Vai atrás do que quer, gosta de liderar e percebe na hora com quem dá para avançar e com quem é melhor negociar. Diante do problema, prefere agir logo, porque o interesse pode esfriar.',
      'A força vem junto com tato para relações. Sabe o que cada um gostaria de ouvir, faz contatos úteis, circula entre lados opostos e se reconcilia com a mesma facilidade com que briga. Ordem e método são a parte difícil.',
    ],
    sinais: [
      'Gosta de chamar atenção e capricha na aparência.',
      'Prefere perguntar a alguém a ler um manual.',
      'Elogia com facilidade e sabe quando isso ajuda.',
      'Reage alto quando limitam a sua liberdade.',
      'Mistura o urgente com o que podia esperar.',
    ],
    divergencia:
      'Filatova descreve alguém que não admite derrota nem mágoa e que vira a história a seu favor. Gulenko conta que, longe do movimento, a mesma pessoa se queixa, fica triste e diz que ninguém a compreende.',
    subtipos: [
      'liderança, coragem e metas próximas com ganho concreto. Tem dúvida ao avaliar a capacidade dos outros e guarda isso para si.',
      'curiosidade, rede ampla de contatos e acordos bons para os dois lados. Pega muita coisa ao mesmo tempo e deixa parte sem terminar.',
    ],
  },
  ILI: {
    retrato: [
      'Acompanha o fluxo dos acontecimentos e pensa nas consequências. Liga causa e efeito, lembra o que já se repetiu e prevê onde uma decisão vai dar. Para este tipo, agir só compensa na hora certa.',
      'Avalia custo e retorno, confere os detalhes e procura o caminho mais curto e seguro. O tom costuma ser cético: avisa do risco, aponta a falha e desconfia de entusiasmo sem base. Quem ouve às vezes acha pessimista; outras vezes, sábio.',
    ],
    sinais: [
      'Acumula conhecimento e lembra detalhes que os outros esqueceram.',
      'Escolhe a opção mais segura entre várias.',
      'Gosta de discutir, mas se irrita e perde o bom humor.',
      'Incomoda-se quando interrompem o sossego.',
      'Economiza dinheiro e energia.',
    ],
    divergencia:
      'Filatova diz que, em saúde, casa e conforto, este tipo depende de quem vive com ele. Gulenko o descreve cuidando disso por conta própria: prudente com a saúde, atento à higiene e exigente com comida.',
    subtipos: [
      'imaginação, contemplação e dúvidas frequentes. Sonha com uma vida harmoniosa, mas espera mais do que age.',
      'metas realistas e máximo resultado com pouco esforço. Aponta o que é inútil e custa a acreditar em projeto novo.',
    ],
  },
  LIE: {
    retrato: [
      'O trabalho com propósito é o estado natural. Calcula cada ação para render mais, separa o que importa do que é miudeza e transforma ideia em prática. Entre o que é útil e o que é interessante, tenta ficar com os dois.',
      'Olha para a frente. Percebe tendências, adota cedo métodos e tecnologias novas e muda de rumo quando um projeto se esgota. O tom é otimista e brincalhão, embora a piada às vezes caia mal. Conforto e aparência ficam em segundo plano.',
    ],
    sinais: [
      'Tem dificuldade de descansar, até nas férias.',
      'Experimenta para ver se funciona e contraria o senso comum.',
      'Gosta de viagem, movimento e esporte ao ar livre.',
      'Confia rápido demais e pode entrar num negócio duvidoso.',
      'Fala bastante sobre onde quer chegar.',
    ],
    divergencia:
      'Filatova afirma que o risco é pensado e calculado antes, e que planejar serve para não perder tempo. Gulenko diz que a pessoa se arrisca confiando no faro e que conversa longamente sem notar a hora.',
    subtipos: [
      'planejamento, dados e cautela com proposta sem prova. Está em busca constante de algo para melhorar.',
      'impulso, bom humor e planos de longo alcance. Decide rápido em emergência e murcha quando falta projeto.',
    ],
  },
  ESI: {
    retrato: [
      'Tem uma noção firme de certo e errado e mede as pessoas por ela. Percebe falsidade, observa como cada um se porta e separa depressa quem é de casa de quem é de fora. Com os seus, a lealdade é grande e costuma ser mostrada em atos.',
      'Por trás do jeito contido há firmeza. Defende a si e aos próximos, impõe limites e aumenta a pressão aos poucos até o outro recuar. Vive mais no presente, cuida bem do que tem e se inquieta com situação indefinida.',
    ],
    sinais: [
      'Passa uma impressão de frieza no primeiro contato.',
      'Espera reciprocidade: afeto sem retorno não interessa.',
      'Guarda por muito tempo o bem e o mal que recebeu.',
      'Não gosta de estranhos dentro de casa.',
      'Mantém as coisas em ordem e aproveita tudo o que tem.',
    ],
    divergencia:
      'Filatova diz que este tipo se sente no dever de reprovar abertamente quem quebra uma norma. Gulenko diz que o julgamento existe, mas fica guardado: só aparece entre conhecidos ou depois de uma ofensa.',
    subtipos: [
      'discrição, senso de dever e julgamento rigoroso, com esforço para tolerar. Pode idealizar alguém à distância.',
      'teimosia, resistência e agilidade em tarefas práticas. A dificuldade dá ânimo, e a pessoa responde na mesma moeda.',
    ],
  },
  IEE: {
    retrato: [
      'Vai atrás do que é raro, interessante e ainda sem dono. Encanta-se depressa, experimenta de tudo e perde o interesse quando a novidade acaba. Percebe o talento de alguém antes da própria pessoa e sabe dar coragem para usá-lo.',
      'Lê intenções em pedaços de frase, tom de voz e expressão do rosto. Faz amizade com facilidade, distribui elogio sincero e aconselha sobre relacionamentos. Horário, papelada e hierarquia ficam em último lugar.',
    ],
    sinais: [
      'Oferece várias saídas para o mesmo problema.',
      'Começa e depois procura quem possa terminar.',
      'Troca de passatempo e de ocupação com frequência.',
      'Inventa histórias e cenas para entreter.',
      'Reage na hora quando alguém tenta mandar.',
    ],
    divergencia:
      'Em Filatova, há um lado de brincadeira: a pessoa provoca, observa a reação dos outros e esconde o que a deixa mal. Gulenko põe a generosidade no centro: faz mais do que esperavam por quem gosta e se magoa quando falta resposta.',
    subtipos: [
      'percepção aguda de motivos e defeitos, com tolerância. Não suporta falsidade e acha saída até para caso perdido.',
      'espontaneidade, elogios e jeito acolhedor, que deixa desconhecidos à vontade. Às vezes fala antes de pensar.',
    ],
  },
  SLI: {
    retrato: [
      'Procura equilíbrio no que sente e no que faz. Guarda na memória sabores, cheiros e texturas, conhece os limites do próprio corpo e separa sem pressa o que agrada do que incomoda. Bonito, para este tipo, é o que também funciona.',
      'Tem mão boa para ferramentas e materiais. Pensa em algumas formas de fazer, escolhe a mais econômica e vai aperfeiçoando até ficar bem feito. Prefere consertar a jogar fora e se guia por bom senso, longe de discurso.',
    ],
    sinais: [
      'Faz só o necessário, mas faz com capricho.',
      'Usa roupa simples, escolhida pelo conforto.',
      'Precisa de liberdade para montar o próprio horário.',
      'Recorre a humor ácido quando a vida aperta.',
      'Mostra carinho ajudando, e pouco com palavras.',
    ],
    divergencia:
      'Filatova descreve alguém que esconde o que sente e parece difícil de decifrar. Gulenko vê contraste: ora distante como um iceberg, ora agitado, e com pouco controle da emoção no meio de uma discussão.',
    subtipos: [
      'individualidade marcada, modéstia e busca de domínio num ofício. Hesita, perde oportunidades e se arrepende depois.',
      'raciocínio rápido para o trabalho e impaciência com método ruim. Testa, confirma e melhora, sem gastar esforço à toa.',
    ],
  },
  LSE: {
    retrato: [
      'Trabalho bem organizado é o centro. Reúne informação, compara opções e começa quando tudo está claro. Valoriza prova, competência e lei que funciona, e se irrita com orientação de quem não entende do assunto.',
      'O cuidado aparece em ações: garantir conforto, consertar, prover, socorrer quem corre perigo. Exige qualidade, trata bem os objetos e descansa com o mesmo empenho com que trabalha. Elogio e diplomacia saem com dificuldade.',
    ],
    sinais: [
      'Sente incômodo ao ficar sem fazer nada.',
      'Diz o que pensa sem rodeio.',
      'Guarda a roupa nova para uma ocasião certa.',
      'Prende-se a detalhes e às vezes estoura o prazo.',
      'Cuida mais da saúde dos outros que da própria.',
    ],
    divergencia:
      'Para Filatova, basta mostrar uma boa prova e a pessoa aceita a tarefa sem drama. Gulenko descreve um debate mais quente: no calor da emoção, ela para de ouvir e insiste no próprio ponto de vista.',
    subtipos: [
      'realismo, ordem e respostas curtas. Valoriza competência, e a franqueza custa alguns atritos.',
      'dedicação à qualidade, gosto por trabalho manual e melhoria constante. Confia mais no método já aprovado.',
    ],
  },
  EII: {
    retrato: [
      'Presta atenção ao que é justo e decente entre as pessoas. Chega a um grupo com cautela, observa o clima e só depois se aproxima. Quem está em dificuldade costuma procurar este tipo, que ouve por muito tempo e se coloca no lugar do outro.',
      'Enxerga qualidades e possibilidades que passam despercebidas e tenta ajudar cada um a crescer, sem forçar. Por fora parece haver calma; por dentro, até um fato pequeno deixa marca. Prefere ritmo tranquilo, poucas pessoas e tarefas bem explicadas.',
    ],
    sinais: [
      'Tem dificuldade de dizer não a um pedido.',
      'Percebe quem se dá bem com quem, mas não sabe o que acham de si.',
      'Aponta um defeito em forma de comentário geral e delicado.',
      'Trabalha devagar, com zelo e disciplina.',
      'Castiga com o silêncio: trata a pessoa como se ela não estivesse ali.',
    ],
    divergencia:
      'Filatova diz que a ofensa fica: a pessoa ergue uma barreira e repassa a cena muitas vezes na cabeça. Gulenko diz que ela prefere não se ocupar de quem a magoou nem juntar lembrança ruim, embora não perdoe traição com facilidade.',
    subtipos: [
      'compreensão, tolerância e busca de acordo. Aceita as pessoas como são e espera com paciência a emoção alheia passar.',
      'curiosidade, reflexão e olhar para o talento dos outros. Cansa-se de trabalho repetitivo e pede prova antes de acreditar.',
    ],
  },
};
