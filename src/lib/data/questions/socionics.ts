import type { SocioQuestion } from '../../types';

// 48 escolhas entre duas frases: 24 sobre o que sai fácil (força) e 24 sobre o que pesa mais (valor).
// - Cada elemento aparece 6 vezes por metade, 3 de cada lado, sempre contra um elemento diferente.
// - Não se enfrentam os pares que não separam tipos: no valor, Ti–Fe, Te–Fi, Ne–Si e Ni–Se (a quadra valoriza os
//   dois ou nenhum); na força, Ne–Fe, Ni–Ti, Se–Te e Si–Fi.
// - As duas frases de um par devem ser igualmente atraentes: as duas boas, do mesmo tamanho, na mesma situação.
// - Escolher uma frase não pode soar mais sensato ou mais maduro do que escolher a outra.
// - Na força, a frase diz algo que a pessoa faz bem, e não algo gostoso: gostar é assunto da metade do valor.
// - Se é iniciativa, disputa e coragem. Dobrar ou cobrar os outros afasta até quem tem Se forte.
// - Si é corpo, conforto e ambiente. Memória, costume e tradição são o Si do MBTI e não entram aqui.
// - As situações saem das descrições em `SOCIO_FONTES`, escritas de novo por nós: nada de copiar ou traduzir itens.
// Mudou uma frase? Mude a `version` do módulo em src/lib/modules.ts e em supabase/schema.sql.

/** Ids de `FONTES` de onde saiu o conteúdo das frases. O Sakinorva inspirou só o estilo. */
export const SOCIO_FONTES: string[] = ['wikisocion-elementos', 'wikisocion-vocabulario', 'sociotype-elements'];

export const SOCIO_QUESTIONS: SocioQuestion[] = [
  { id: 'sf01', half: 'forca', prompt: 'Lendo o começo de uma história, sai mais fácil…', a: { el: 'Ne', text: 'bolar vários finais, um mais inesperado que o outro' }, b: { el: 'Ni', text: 'farejar cedo como ela vai terminar, e por quê' } },
  { id: 'sf02', half: 'forca', prompt: 'Quando um plano dá errado no meio, sai mais fácil…', a: { el: 'Ne', text: 'ter outra ideia, que ninguém tinha cogitado' }, b: { el: 'Se', text: 'tomar a frente e virar a situação na hora' } },
  { id: 'sf03', half: 'forca', prompt: 'Passeando por uma feira, sai mais fácil…', a: { el: 'Si', text: 'escolher a fruta no ponto pelo toque e pelo cheiro' }, b: { el: 'Ne', text: 'ver um objeto velho e pensar em outro uso para ele' } },
  { id: 'sf04', half: 'forca', prompt: 'Numa reunião que travou, sai mais fácil…', a: { el: 'Te', text: 'apontar o que dá para fazer já, com o que existe' }, b: { el: 'Ne', text: 'puxar um ângulo novo, que muda a conversa toda' } },
  { id: 'sf05', half: 'forca', prompt: 'Ouvindo uma opinião diferente da sua, sai mais fácil…', a: { el: 'Ne', text: 'pensar em situações em que ela poderia dar certo' }, b: { el: 'Ti', text: 'ver em que pontos ela se sustenta e em quais não' } },
  { id: 'sf06', half: 'forca', prompt: 'Numa turma que acabou de se formar, sai mais fácil…', a: { el: 'Fi', text: 'sentir logo com quem você tem afinidade de verdade' }, b: { el: 'Ne', text: 'adivinhar no que cada pessoa se daria muito bem' } },
  { id: 'sf07', half: 'forca', prompt: 'Quando uma briga está para estourar, sai mais fácil…', a: { el: 'Ni', text: 'sentir a hora de falar e a hora de deixar passar' }, b: { el: 'Se', text: 'encarar a situação de frente, sem perder o pé' } },
  { id: 'sf08', half: 'forca', prompt: 'Preparando um dia fora de casa, sai mais fácil…', a: { el: 'Ni', text: 'acertar a hora de sair e de voltar, antes que encha' }, b: { el: 'Si', text: 'escolher roupa e sapato que não vão incomodar' } },
  { id: 'sf09', half: 'forca', prompt: 'Lendo as notícias, sai mais fácil…', a: { el: 'Ni', text: 'imaginar no que aquilo vai dar daqui a uns anos' }, b: { el: 'Te', text: 'separar o que é fato do que é só opinião' } },
  { id: 'sf10', half: 'forca', prompt: 'Falando de algo que você viveu, sai mais fácil…', a: { el: 'Fe', text: 'imitar vozes, exagerar e prender quem escuta' }, b: { el: 'Ni', text: 'achar uma imagem que resume tudo o que aconteceu' } },
  { id: 'sf11', half: 'forca', prompt: 'Reencontrando alguém depois de anos, sai mais fácil…', a: { el: 'Fi', text: 'saber se o carinho entre vocês continua o mesmo' }, b: { el: 'Ni', text: 'ver o rumo que a vida da pessoa foi tomando' } },
  { id: 'sf12', half: 'forca', prompt: 'No meio de uma multidão, sai mais fácil…', a: { el: 'Se', text: 'abrir caminho e chegar aonde você quer' }, b: { el: 'Si', text: 'achar um canto fresco, com sombra e menos aperto' } },
  { id: 'sf13', half: 'forca', prompt: 'Numa fila que virou bagunça, sai mais fácil…', a: { el: 'Se', text: 'tomar a iniciativa e pôr a fila para andar' }, b: { el: 'Ti', text: 'pensar numa ordem que valha igual para todos' } },
  { id: 'sf14', half: 'forca', prompt: 'Abrindo um evento, sai mais fácil…', a: { el: 'Fe', text: 'aquecer a plateia até ela rir e aplaudir' }, b: { el: 'Se', text: 'subir ao palco sem hesitar e tomar conta dele' } },
  { id: 'sf15', half: 'forca', prompt: 'Quando alguém maltrata um amigo seu, sai mais fácil…', a: { el: 'Se', text: 'entrar na frente e tomar a defesa dele na hora' }, b: { el: 'Fi', text: 'perceber o quanto aquilo magoou, mesmo sem ele dizer' } },
  { id: 'sf16', half: 'forca', prompt: 'Montando um canto para trabalhar, sai mais fácil…', a: { el: 'Te', text: 'escolher os equipamentos que rendem mais pelo preço' }, b: { el: 'Si', text: 'ajustar luz, cadeira e altura até o corpo agradecer' } },
  { id: 'sf17', half: 'forca', prompt: 'Aprendendo uma dança, sai mais fácil…', a: { el: 'Si', text: 'sentir no corpo o jeito certo de cada movimento' }, b: { el: 'Ti', text: 'entender a contagem e a estrutura dos passos' } },
  { id: 'sf18', half: 'forca', prompt: 'Com uma criança agitada, sai mais fácil…', a: { el: 'Si', text: 'perceber se é sono, fome ou calor, e resolver' }, b: { el: 'Fe', text: 'fazer careta e brincadeira até ela cair na risada' } },
  { id: 'sf19', half: 'forca', prompt: 'Quando alguém explica mal uma coisa, sai mais fácil…', a: { el: 'Ti', text: 'arrumar a explicação até ela ficar coerente' }, b: { el: 'Te', text: 'mostrar logo como se faz na prática' } },
  { id: 'sf20', half: 'forca', prompt: 'Vendendo algo que é seu, sai mais fácil…', a: { el: 'Fe', text: 'conquistar quem compra com simpatia e graça' }, b: { el: 'Te', text: 'saber o preço justo e o que vale destacar' } },
  { id: 'sf21', half: 'forca', prompt: 'Com alguém novo na equipe, sai mais fácil…', a: { el: 'Te', text: 'passar as tarefas e as ferramentas que vai usar' }, b: { el: 'Fi', text: 'perceber quando já dá para falar de coisas pessoais' } },
  { id: 'sf22', half: 'forca', prompt: 'Num debate entre amigos, sai mais fácil…', a: { el: 'Ti', text: 'definir bem as palavras antes que vire confusão' }, b: { el: 'Fe', text: 'fazer todo mundo entrar na conversa com vontade' } },
  { id: 'sf23', half: 'forca', prompt: 'Quando pedem a sua opinião sobre uma briga, sai mais fácil…', a: { el: 'Ti', text: 'mostrar quem foi incoerente e em que momento' }, b: { el: 'Fi', text: 'entender quem se magoou e o que quebrou entre eles' } },
  { id: 'sf24', half: 'forca', prompt: 'Numa festa de família, sai mais fácil…', a: { el: 'Fi', text: 'notar quem anda sem se falar, mesmo sem ninguém contar' }, b: { el: 'Fe', text: 'puxar música, brinde e risada com todo mundo' } },

  { id: 'sv01', half: 'valor', prompt: 'Numa viagem, pesa mais…', a: { el: 'Ni', text: 'viver algo que dê outro sentido à sua vida' }, b: { el: 'Ne', text: 'topar com o que não estava no roteiro' } },
  { id: 'sv02', half: 'valor', prompt: 'Num jogo, pesa mais…', a: { el: 'Ne', text: 'ter muitos jeitos diferentes de jogar' }, b: { el: 'Se', text: 'ter disputa de verdade, até o último minuto' } },
  { id: 'sv03', half: 'valor', prompt: 'Num curso, pesa mais…', a: { el: 'Te', text: 'aprender algo que dá para usar na semana seguinte' }, b: { el: 'Ne', text: 'abrir a cabeça para assuntos que você nem conhecia' } },
  { id: 'sv04', half: 'valor', prompt: 'Numa conversa sobre um tema difícil, pesa mais…', a: { el: 'Ne', text: 'aparecer um ponto de vista que ninguém esperava' }, b: { el: 'Ti', text: 'cada um saber definir bem do que está falando' } },
  { id: 'sv05', half: 'valor', prompt: 'Num aniversário, pesa mais…', a: { el: 'Fe', text: 'abraço, parabéns em coro e muita animação' }, b: { el: 'Ne', text: 'um programa diferente de tudo o que já fizeram' } },
  { id: 'sv06', half: 'valor', prompt: 'Em quem você quer por perto, pesa mais…', a: { el: 'Ne', text: 'a pessoa viver inventando moda e ideia nova' }, b: { el: 'Fi', text: 'a pessoa gostar de você de um jeito sincero' } },
  { id: 'sv07', half: 'valor', prompt: 'Numa casa, pesa mais…', a: { el: 'Si', text: 'ser gostosa de ficar, com cama boa e luz suave' }, b: { el: 'Ni', text: 'ter um canto para sonhar e deixar a mente ir longe' } },
  { id: 'sv08', half: 'valor', prompt: 'Numa mudança de emprego, pesa mais…', a: { el: 'Ni', text: 'ser o passo certo para a vida que você imagina' }, b: { el: 'Te', text: 'pagar bem e ter um trabalho que dá resultado' } },
  { id: 'sv09', half: 'valor', prompt: 'Num livro de história, pesa mais…', a: { el: 'Ti', text: 'explicar as causas de um jeito que se sustenta' }, b: { el: 'Ni', text: 'mostrar para onde aqueles fatos estavam levando' } },
  { id: 'sv10', half: 'valor', prompt: 'Numa cerimônia, pesa mais…', a: { el: 'Ni', text: 'o que aquele momento significa na vida inteira' }, b: { el: 'Fe', text: 'a emoção do grupo, com choro e riso à solta' } },
  { id: 'sv11', half: 'valor', prompt: 'Numa carta de alguém especial, pesa mais…', a: { el: 'Fi', text: 'o carinho que a pessoa mostra por você' }, b: { el: 'Ni', text: 'as lembranças e os sonhos que ela desperta' } },
  { id: 'sv12', half: 'valor', prompt: 'Numa trilha, pesa mais…', a: { el: 'Si', text: 'parar, respirar e curtir o vento e o cheiro do mato' }, b: { el: 'Se', text: 'vencer a subida mais dura e chegar lá em cima' } },
  { id: 'sv13', half: 'valor', prompt: 'Num projeto seu, pesa mais…', a: { el: 'Se', text: 'ir até o fim com garra, custe o que custar' }, b: { el: 'Te', text: 'gastar pouco e entregar algo que funcione bem' } },
  { id: 'sv14', half: 'valor', prompt: 'Num grupo que quer crescer, pesa mais…', a: { el: 'Ti', text: 'cada pessoa saber seu papel e a regra do jogo' }, b: { el: 'Se', text: 'ter coragem para disputar espaço com os grandes' } },
  { id: 'sv15', half: 'valor', prompt: 'Num show, pesa mais…', a: { el: 'Se', text: 'a presença forte de quem toma conta do palco' }, b: { el: 'Fe', text: 'o público cantando junto, com o coração na mão' } },
  { id: 'sv16', half: 'valor', prompt: 'Num momento de crise, pesa mais…', a: { el: 'Se', text: 'ter alguém que decide e vai à luta com você' }, b: { el: 'Fi', text: 'ter alguém que fica do seu lado por afeto' } },
  { id: 'sv17', half: 'valor', prompt: 'Numa compra, pesa mais…', a: { el: 'Te', text: 'durar bastante e valer cada real que custou' }, b: { el: 'Si', text: 'ser confortável e dar gosto de usar todo dia' } },
  { id: 'sv18', half: 'valor', prompt: 'Num dia cheio, pesa mais…', a: { el: 'Ti', text: 'saber exatamente o que vale e o que não vale' }, b: { el: 'Si', text: 'fazer pausas, comer com calma e não se esgotar' } },
  { id: 'sv19', half: 'valor', prompt: 'Numa noite em família, pesa mais…', a: { el: 'Fe', text: 'todo mundo falando alto e rindo junto' }, b: { el: 'Si', text: 'sofá macio, comida quente e nada para fazer' } },
  { id: 'sv20', half: 'valor', prompt: 'Quando você fica doente, pesa mais…', a: { el: 'Si', text: 'cama limpa, sopa quente e o corpo em paz' }, b: { el: 'Fi', text: 'sentir que alguém se importa de verdade' } },
  { id: 'sv21', half: 'valor', prompt: 'Numa regra do trabalho, pesa mais…', a: { el: 'Te', text: 'ela ajudar a fazer o serviço render' }, b: { el: 'Ti', text: 'ela ser coerente com todas as outras' } },
  { id: 'sv22', half: 'valor', prompt: 'Numa apresentação, pesa mais…', a: { el: 'Fe', text: 'mexer com as pessoas e deixar a sala vibrando' }, b: { el: 'Te', text: 'trazer informação útil, que dá para conferir' } },
  { id: 'sv23', half: 'valor', prompt: 'Quando um amigo erra, pesa mais…', a: { el: 'Fi', text: 'o que vocês já viveram e o afeto que existe' }, b: { el: 'Ti', text: 'usar com ele a mesma medida que usa com todos' } },
  { id: 'sv24', half: 'valor', prompt: 'Numa declaração de amor, pesa mais…', a: { el: 'Fi', text: 'a certeza de que o sentimento é sincero e fica' }, b: { el: 'Fe', text: 'a emoção de ouvir aquilo dito com todas as letras' } },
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
