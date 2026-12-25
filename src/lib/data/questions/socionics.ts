import type { SocioQuestion } from '../../types';

// 48 escolhas entre duas frases: 24 sobre o que sai fácil (força) e 24 sobre o que pesa mais (valor).
// - Cada elemento aparece 6 vezes por metade, 3 de cada lado, sempre contra um elemento diferente.
// - Não se enfrentam os pares que não separam tipos: no valor, Ti–Fe, Te–Fi, Ne–Si e Ni–Se (a quadra valoriza os
//   dois ou nenhum); na força, Ne–Fe, Ni–Ti, Se–Te e Si–Fi.
// - As duas frases de um par devem ser igualmente atraentes: as duas boas, do mesmo tamanho, na mesma situação.
// - Escolher uma frase não pode soar mais sensato ou mais maduro do que escolher a outra.
// - Na força, a frase diz algo que a pessoa faz bem, e não algo gostoso: gostar é assunto da metade do valor.
// - Se é iniciativa, disputa e coragem. Dobrar ou cobrar os outros afasta até quem tem Se forte.
// Mudou uma frase? Mude a `version` do módulo em src/lib/modules.ts.
export const SOCIO_QUESTIONS: SocioQuestion[] = [
  { id: 'sf01', half: 'forca', prompt: 'Pensando no futuro de um projeto, sai mais fácil…', a: { el: 'Ne', text: 'listar vários caminhos que ele ainda pode tomar' }, b: { el: 'Ni', text: 'sentir para onde ele está indo e quando vai virar' } },
  { id: 'sf02', half: 'forca', prompt: 'Quando aparece uma chance nova, sai mais fácil…', a: { el: 'Ne', text: 'imaginar usos em que ninguém tinha pensado' }, b: { el: 'Se', text: 'agarrar logo e fazer acontecer com o que tem' } },
  { id: 'sf03', half: 'forca', prompt: 'Escolhendo um presente, sai mais fácil…', a: { el: 'Si', text: 'acertar algo bom de tocar, de vestir ou de usar' }, b: { el: 'Ne', text: 'ter uma ideia em que ninguém mais pensaria' } },
  { id: 'sf04', half: 'forca', prompt: 'Para resolver um problema chato, sai mais fácil…', a: { el: 'Te', text: 'achar o jeito que funciona com menos trabalho' }, b: { el: 'Ne', text: 'inventar uma saída bem diferente das de sempre' } },
  { id: 'sf05', half: 'forca', prompt: 'Ao aprender um assunto novo, sai mais fácil…', a: { el: 'Ne', text: 'ligar o assunto a outros que parecem distantes' }, b: { el: 'Ti', text: 'organizar o assunto em partes que se encaixam' } },
  { id: 'sf06', half: 'forca', prompt: 'Ao conhecer alguém, sai mais fácil…', a: { el: 'Fi', text: 'perceber se dali pode sair uma relação de confiança' }, b: { el: 'Ne', text: 'perceber um talento que a pessoa nem sabe que tem' } },
  { id: 'sf07', half: 'forca', prompt: 'Numa negociação difícil, sai mais fácil…', a: { el: 'Ni', text: 'reconhecer o momento certo de fazer a proposta' }, b: { el: 'Se', text: 'perceber a força de cada lado e não se intimidar' } },
  { id: 'sf08', half: 'forca', prompt: 'Numa semana puxada, sai mais fácil…', a: { el: 'Ni', text: 'notar com antecedência o que vai acabar atrasando' }, b: { el: 'Si', text: 'notar a hora em que o corpo precisa de uma pausa' } },
  { id: 'sf09', half: 'forca', prompt: 'Antes de uma viagem, sai mais fácil…', a: { el: 'Ni', text: 'prever em que momento as coisas podem apertar' }, b: { el: 'Te', text: 'comparar preços e trajetos e ver o que compensa' } },
  { id: 'sf10', half: 'forca', prompt: 'Ao contar uma história, sai mais fácil…', a: { el: 'Fe', text: 'fazer as pessoas rirem ou se emocionarem junto' }, b: { el: 'Ni', text: 'mostrar como, aos poucos, uma coisa levou à outra' } },
  { id: 'sf11', half: 'forca', prompt: 'Quando uma amizade muda, sai mais fácil…', a: { el: 'Fi', text: 'perceber o que cada lado está sentindo pelo outro' }, b: { el: 'Ni', text: 'perceber que a mudança já vinha de muito tempo' } },
  { id: 'sf12', half: 'forca', prompt: 'Ao chegar a um lugar novo, sai mais fácil…', a: { el: 'Se', text: 'notar logo quem manda ali e garantir seu espaço' }, b: { el: 'Si', text: 'notar logo o que incomoda: luz, cheiro, barulho' } },
  { id: 'sf13', half: 'forca', prompt: 'Num jogo de tabuleiro, sai mais fácil…', a: { el: 'Se', text: 'partir para o ataque e tomar a dianteira' }, b: { el: 'Ti', text: 'entender a fundo como as regras se combinam' } },
  { id: 'sf14', half: 'forca', prompt: 'Com um grupo desanimado, sai mais fácil…', a: { el: 'Fe', text: 'levantar o astral com uma brincadeira ou uma fala' }, b: { el: 'Se', text: 'pôr as pessoas em movimento e ir na frente' } },
  { id: 'sf15', half: 'forca', prompt: 'Quando alguém passa do limite, sai mais fácil…', a: { el: 'Se', text: 'dizer não na hora e defender o que é seu' }, b: { el: 'Fi', text: 'medir a distância certa para manter da pessoa' } },
  { id: 'sf16', half: 'forca', prompt: 'Arrumando um cômodo, sai mais fácil…', a: { el: 'Te', text: 'deixar o espaço prático, com tudo à mão' }, b: { el: 'Si', text: 'acertar as cores, as texturas e o aconchego' } },
  { id: 'sf17', half: 'forca', prompt: 'Fazendo uma receita nova, sai mais fácil…', a: { el: 'Si', text: 'acertar o ponto pelo cheiro, pela cor e pelo gosto' }, b: { el: 'Ti', text: 'entender por que cada passo vem naquela ordem' } },
  { id: 'sf18', half: 'forca', prompt: 'Recebendo visitas, sai mais fácil…', a: { el: 'Si', text: 'deixar comida, assento e temperatura no ponto' }, b: { el: 'Fe', text: 'animar a conversa e envolver todo mundo' } },
  { id: 'sf19', half: 'forca', prompt: 'Quando um aparelho para de funcionar, sai mais fácil…', a: { el: 'Ti', text: 'deduzir a falha pela forma como ele é montado' }, b: { el: 'Te', text: 'testar o que costuma resolver e ver no que dá' } },
  { id: 'sf20', half: 'forca', prompt: 'Apresentando uma ideia, sai mais fácil…', a: { el: 'Fe', text: 'falar com energia e contagiar quem está ouvindo' }, b: { el: 'Te', text: 'mostrar números e exemplos do que já deu certo' } },
  { id: 'sf21', half: 'forca', prompt: 'Ajudando alguém com um problema, sai mais fácil…', a: { el: 'Te', text: 'indicar o que fazer e por onde começar' }, b: { el: 'Fi', text: 'entender o que aquilo significa para a pessoa' } },
  { id: 'sf22', half: 'forca', prompt: 'Quando uma discussão esquenta, sai mais fácil…', a: { el: 'Ti', text: 'mostrar em que ponto o argumento não fecha' }, b: { el: 'Fe', text: 'mudar o tom da conversa e aliviar o clima' } },
  { id: 'sf23', half: 'forca', prompt: 'Para decidir se algo foi justo, sai mais fácil…', a: { el: 'Ti', text: 'aplicar o mesmo critério a todos os casos' }, b: { el: 'Fi', text: 'pesar a intenção e o coração de cada pessoa' } },
  { id: 'sf24', half: 'forca', prompt: 'Percebendo que alguém está triste, sai mais fácil…', a: { el: 'Fi', text: 'ficar por perto e entender do que ela precisa' }, b: { el: 'Fe', text: 'puxar a pessoa para cima e arrancar um sorriso' } },

  { id: 'sv01', half: 'valor', prompt: 'Numa boa conversa, pesa mais…', a: { el: 'Ni', text: 'chegar a um sentido mais fundo do que está acontecendo' }, b: { el: 'Ne', text: 'abrir ideias novas, mesmo sem chegar a uma conclusão' } },
  { id: 'sv02', half: 'valor', prompt: 'Num trabalho, pesa mais…', a: { el: 'Ne', text: 'ter liberdade para experimentar coisas diferentes' }, b: { el: 'Se', text: 'ter desafios grandes, que peçam garra e decisão' } },
  { id: 'sv03', half: 'valor', prompt: 'Em quem trabalha com você, pesa mais…', a: { el: 'Te', text: 'saber fazer bem e entregar o que combinou' }, b: { el: 'Ne', text: 'ter ideias e enxergar saídas que você não viu' } },
  { id: 'sv04', half: 'valor', prompt: 'Num vídeo que explica um tema, pesa mais…', a: { el: 'Ne', text: 'uma ideia surpreendente, que abre outras perguntas' }, b: { el: 'Ti', text: 'uma explicação clara, em que tudo se encaixa' } },
  { id: 'sv05', half: 'valor', prompt: 'Num encontro com amigos, pesa mais…', a: { el: 'Fe', text: 'muita risada, música e emoção à mostra' }, b: { el: 'Ne', text: 'assuntos inesperados e planos fora do comum' } },
  { id: 'sv06', half: 'valor', prompt: 'Numa amizade, pesa mais…', a: { el: 'Ne', text: 'ter sempre algo novo para descobrir na pessoa' }, b: { el: 'Fi', text: 'saber que a confiança é firme e não se perde à toa' } },
  { id: 'sv07', half: 'valor', prompt: 'Num fim de semana, pesa mais…', a: { el: 'Si', text: 'descansar bem, comer bem e não ter pressa' }, b: { el: 'Ni', text: 'ter tempo para imaginar e pensar na vida' } },
  { id: 'sv08', half: 'valor', prompt: 'Num plano, pesa mais…', a: { el: 'Ni', text: 'ele fazer parte de um rumo maior, de longo prazo' }, b: { el: 'Te', text: 'cada passo ser viável e trazer resultado' } },
  { id: 'sv09', half: 'valor', prompt: 'Numa teoria, pesa mais…', a: { el: 'Ti', text: 'as partes se encaixarem sem contradição' }, b: { el: 'Ni', text: 'ela mostrar como as coisas mudam com o tempo' } },
  { id: 'sv10', half: 'valor', prompt: 'Num filme ou numa música, pesa mais…', a: { el: 'Ni', text: 'a imagem que continua na cabeça dias depois' }, b: { el: 'Fe', text: 'a emoção forte que toma conta de quem está ali' } },
  { id: 'sv11', half: 'valor', prompt: 'Num relacionamento, pesa mais…', a: { el: 'Fi', text: 'gostar da pessoa como ela é, sem disfarce' }, b: { el: 'Ni', text: 'imaginar o mesmo futuro e caminhar para ele' } },
  { id: 'sv12', half: 'valor', prompt: 'Numa atividade física, pesa mais…', a: { el: 'Si', text: 'o prazer do movimento e o bem-estar no corpo' }, b: { el: 'Se', text: 'a disputa, o esforço e a vontade de vencer' } },
  { id: 'sv13', half: 'valor', prompt: 'Em quem lidera, pesa mais…', a: { el: 'Se', text: 'ter pulso e abrir caminho quando todos hesitam' }, b: { el: 'Te', text: 'conhecer o trabalho e decidir com base em fatos' } },
  { id: 'sv14', half: 'valor', prompt: 'Numa equipe, pesa mais…', a: { el: 'Ti', text: 'ter regras claras, iguais para todo mundo' }, b: { el: 'Se', text: 'ter gente com garra, que não recua fácil' } },
  { id: 'sv15', half: 'valor', prompt: 'Num time que você admira, pesa mais…', a: { el: 'Se', text: 'a força que ele tem para virar um jogo difícil' }, b: { el: 'Fe', text: 'a vibração que ele passa para a torcida' } },
  { id: 'sv16', half: 'valor', prompt: 'Em alguém que você respeita, pesa mais…', a: { el: 'Se', text: 'não se dobrar, mesmo sob muita pressão' }, b: { el: 'Fi', text: 'ser leal a quem ama, mesmo quando custa caro' } },
  { id: 'sv17', half: 'valor', prompt: 'Numa rotina, pesa mais…', a: { el: 'Te', text: 'usar bem o tempo e terminar o que importa' }, b: { el: 'Si', text: 'respeitar o próprio ritmo e se sentir bem' } },
  { id: 'sv18', half: 'valor', prompt: 'Para estudar algo difícil, pesa mais…', a: { el: 'Ti', text: 'ter cada conceito bem definido e em ordem' }, b: { el: 'Si', text: 'ter um canto confortável, com silêncio e luz boa' } },
  { id: 'sv19', half: 'valor', prompt: 'Num jantar especial, pesa mais…', a: { el: 'Fe', text: 'a conversa alegre e o clima de celebração' }, b: { el: 'Si', text: 'a comida, a cadeira boa e o ambiente calmo' } },
  { id: 'sv20', half: 'valor', prompt: 'Quando o dia foi ruim, pesa mais…', a: { el: 'Si', text: 'um banho quente, uma coberta e silêncio' }, b: { el: 'Fi', text: 'alguém de confiança com quem dá para se abrir' } },
  { id: 'sv21', half: 'valor', prompt: 'Para acreditar numa informação, pesa mais…', a: { el: 'Te', text: 'ela ter funcionado na prática, com dados à mostra' }, b: { el: 'Ti', text: 'ela fazer sentido por dentro, sem se contradizer' } },
  { id: 'sv22', half: 'valor', prompt: 'No fim de uma reunião, pesa mais…', a: { el: 'Fe', text: 'sair com o grupo unido e cheio de vontade' }, b: { el: 'Te', text: 'sair com decisões úteis e tempo bem usado' } },
  { id: 'sv23', half: 'valor', prompt: 'Numa divergência séria, pesa mais…', a: { el: 'Fi', text: 'preservar o vínculo com quem importa para você' }, b: { el: 'Ti', text: 'seguir o que é coerente, seja quem for a pessoa' } },
  { id: 'sv24', half: 'valor', prompt: 'Numa relação próxima, pesa mais…', a: { el: 'Fi', text: 'ter um vínculo quieto, que não precisa de prova' }, b: { el: 'Fe', text: 'demonstrar carinho em voz alta, sem guardar nada' } },
];

/** Ordem de apresentação: alterna as metades e nunca repete um elemento em perguntas seguidas. */
export const SOCIO_ORDER: string[] = [
  'sf14', 'sv11', 'sf05', 'sv17', 'sf23', 'sv05', 'sf09', 'sv19',
  'sf04', 'sv10', 'sf06', 'sv18', 'sf24', 'sv03', 'sf07', 'sv23',
  'sf20', 'sv02', 'sf19', 'sv01', 'sf13', 'sv07', 'sf15', 'sv04',
  'sf11', 'sv21', 'sf03', 'sv09', 'sf12', 'sv06', 'sf16', 'sv14',
  'sf10', 'sv13', 'sf08', 'sv15', 'sf21', 'sv12', 'sf01', 'sv22',
  'sf02', 'sv24', 'sf17', 'sv08', 'sf18', 'sv16', 'sf22', 'sv20',
];
