export interface Term {
  term: string;
  text: string;
  href?: string;
}

export const GLOSSARIO: Term[] = [
  { term: 'Aquiescência', text: 'Tendência a concordar com as frases independentemente do conteúdo. É detectada comparando respostas a itens diretos e invertidos do mesmo traço.' },
  { term: 'Asa (Eneagrama)', text: 'Tipo vizinho ao tipo central que dá cor ao estilo da pessoa. Ex.: 3w2 é um Tipo 3 com asa 2.' },
  { term: 'Big Five', text: 'Modelo de cinco grandes fatores — Abertura, Conscienciosidade, Extroversão, Amabilidade e Neuroticismo — obtido por análise fatorial da linguagem e de questionários. É o modelo de personalidade com mais evidência científica (selo A).', href: '/ficha/bigfive-o' },
  { term: 'Confiabilidade', text: 'O quanto um teste produz resultados consistentes, seja entre itens que medem a mesma coisa, seja ao repetir o teste depois de um tempo.' },
  { term: 'Dicotomia', text: 'Cada um dos quatro eixos do MBTI: Extroversão/Introversão, Sensação/Intuição, Pensamento/Sentimento e Julgamento/Percepção.' },
  { term: 'DOI', text: 'Digital Object Identifier: código permanente de um artigo ou livro. Na página de Fontes, cada DOI leva direto à publicação original.', href: '/fontes' },
  { term: 'Eixo indefinido (x)', text: 'No resultado do MBTI, eixo cuja preferência ficou com menos de 70% de probabilidade. O site mostra “x” em vez de forçar uma letra.' },
  { term: 'Estabilidade emocional', text: 'Polo oposto ao Neuroticismo no Big Five: calma, serenidade e recuperação rápida depois do estresse.' },
  { term: 'Faceta', text: 'Subdivisão de um fator do Big Five. Ex.: Assertividade e Gregarismo são facetas de Extroversão.' },
  { term: 'Função cognitiva', text: 'Na teoria junguiana, um dos oito modos de perceber (Ni, Ne, Si, Se) ou de julgar (Ti, Te, Fi, Fe).', href: '/ficha/funcao-ni' },
  { term: 'Função dominante, auxiliar e inferior', text: 'A dominante é a função mais usada e confiável; a auxiliar a equilibra; a inferior é a menos desenvolvida e costuma aparecer sob estresse.' },
  { term: 'Instinto (Eneagrama)', text: 'Área de prioridade vital: autopreservação (segurança), social (grupo) ou sexual (vínculos intensos um a um).', href: '/ficha/instinto-sp' },
  { term: 'Intervalo de confiança', text: 'Faixa de valores onde a média verdadeira provavelmente está. No Big Five deste site é de 95%: quanto mais coerentes as respostas, mais estreita a faixa.' },
  { term: 'IPIP', text: 'International Personality Item Pool: banco de itens de personalidade de domínio público criado por Lewis Goldberg e colegas.' },
  { term: 'Item invertido', text: 'Frase cuja concordância indica o polo oposto do traço. Ex.: “Não falo muito” conta contra Extroversão.' },
  { term: 'Meta-análise', text: 'Estudo que combina estatisticamente os resultados de muitos estudos sobre a mesma pergunta. É uma das formas mais fortes de evidência científica.', href: '/fontes' },
  { term: 'Misstype', text: 'Tipagem errada: quando o rótulo não corresponde ao funcionamento real da pessoa. Margens curtas entre tipos aumentam esse risco.' },
  { term: 'Modelo A', text: 'Modelo da Socionics com oito funções organizadas em blocos (Ego, Superego, Superid e Id).' },
  { term: 'Norma', text: 'Distribuição de referência de um grupo de pessoas, usada para transformar uma pontuação em percentil.' },
  { term: 'Percentil', text: 'Porcentagem de pessoas de uma amostra com pontuação menor que a sua. Só faz sentido quando há uma norma.' },
  { term: 'Posição (Psicosofia)', text: 'Lugar de um aspecto na ordem do tipo (1ª a 4ª). Indica confiança em si (Self) e abertura aos outros (Others) naquele aspecto.', href: '/ficha/ap-aspecto-v' },
  { term: 'Probabilidade a posteriori', text: 'Chance de uma hipótese estar certa depois de considerar as respostas. É a porcentagem mostrada ao lado de cada tipo nos resultados.', href: '/metodologia' },
  { term: 'Psicosofia (AP)', text: 'Attitudinal Psyche, modelo de Alexander Afanasyev com quatro aspectos: Vontade, Lógica, Emoção e Física. Não tem estudos empíricos publicados (selo D).' },
  { term: 'Quadra', text: 'Grupo de quatro tipos da Socionics que compartilham valores (Alfa, Beta, Gama, Delta).' },
  { term: 'Revisão por pares', text: 'Avaliação de um artigo por outros pesquisadores da área antes da publicação num periódico científico. Filtra erros, mas não garante que o resultado se repita.' },
  { term: 'Revisão sistemática', text: 'Levantamento de todos os estudos sobre um tema com regras explícitas de busca e seleção, para não escolher só os que confirmam uma ideia.' },
  { term: 'Self e Others', text: 'Na Psicosofia: Self+ é confiança em si naquele aspecto; Others+ é abertura à opinião e à influência dos outros.' },
  { term: 'Selo de evidência', text: 'Nota de A a E que o site dá a cada sistema conforme o volume e a qualidade da pesquisa independente que o testou: A consolidada, B parcial, C limitada, D sem validação, E testado e não confirmado.', href: '/fontes' },
  { term: 'Signo solar', text: 'Signo em que o Sol estava no dia do nascimento. Tradição simbólica: testes controlados não encontraram relação com personalidade (selo E).', href: '/signo' },
  { term: 'Subtipo', text: 'Combinação do tipo do Eneagrama com o instinto dominante. Claudio Naranjo descreveu 27 subtipos.' },
  { term: 'Temperamento', text: 'Agrupamento dos 16 tipos proposto por David Keirsey (Keirsey & Bates, 1978): NT (Racionais), NF (Idealistas), SJ (Guardiões) e SP (Artesãos). Não tem validação psicométrica própria.' },
  { term: 'Tríade', text: 'No Eneagrama, agrupamento dos tipos por centro: instintivo (8, 9, 1), emocional (2, 3, 4) e mental (5, 6, 7).' },
  { term: 'Validade', text: 'O quanto um teste mede de fato aquilo que diz medir. Um teste pode ser confiável (consistente) e mesmo assim pouco válido.' },
  { term: 'Veredito inconclusivo', text: 'Quando nenhuma hipótese tem probabilidade suficiente, o site mostra as alternativas mais prováveis em vez de forçar um rótulo.' },
];
