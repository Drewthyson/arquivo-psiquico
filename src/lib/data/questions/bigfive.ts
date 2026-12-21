import type { BigFiveQuestion } from '../../types';

/**
 * IPIP Big-Five Factor Markers, 50 itens (Goldberg, 1992).
 * Os itens do IPIP são de domínio público (ipip.ori.org).
 * Tradução livre para o português, ainda NÃO validada em amostra brasileira.
 * O fator 4 é apresentado como Neuroticismo (N), o inverso de Estabilidade Emocional.
 * A ordem segue o original (E, A, C, N, O intercalados).
 */
export const BIGFIVE_QUESTIONS: BigFiveQuestion[] = [
  { id: 'b01', factor: 'E', key: 1, text: 'Sou a alma da festa.' },
  { id: 'b02', factor: 'A', key: -1, text: 'Me preocupo pouco com os outros.' },
  { id: 'b03', factor: 'C', key: 1, text: 'Sempre me preparo com antecedência.' },
  { id: 'b04', factor: 'N', key: 1, text: 'Me estresso com facilidade.' },
  { id: 'b05', factor: 'O', key: 1, text: 'Tenho um vocabulário rico.' },
  { id: 'b06', factor: 'E', key: -1, text: 'Não falo muito.' },
  { id: 'b07', factor: 'A', key: 1, text: 'Me interesso pelas pessoas.' },
  { id: 'b08', factor: 'C', key: -1, text: 'Deixo minhas coisas espalhadas.' },
  { id: 'b09', factor: 'N', key: -1, text: 'Passo a maior parte do tempo em calma.' },
  { id: 'b10', factor: 'O', key: -1, text: 'Tenho dificuldade para entender ideias abstratas.' },
  { id: 'b11', factor: 'E', key: 1, text: 'Fico à vontade no meio de outras pessoas.' },
  { id: 'b12', factor: 'A', key: -1, text: 'Ofendo as pessoas.' },
  { id: 'b13', factor: 'C', key: 1, text: 'Presto atenção aos detalhes.' },
  { id: 'b14', factor: 'N', key: 1, text: 'Me preocupo com as coisas.' },
  { id: 'b15', factor: 'O', key: 1, text: 'Tenho uma imaginação fértil.' },
  { id: 'b16', factor: 'E', key: -1, text: 'Prefiro ficar nos bastidores.' },
  { id: 'b17', factor: 'A', key: 1, text: 'Me solidarizo com os sentimentos dos outros.' },
  { id: 'b18', factor: 'C', key: -1, text: 'Acabo fazendo as coisas de qualquer jeito.' },
  { id: 'b19', factor: 'N', key: -1, text: 'Raramente me sinto triste.' },
  { id: 'b20', factor: 'O', key: -1, text: 'Não me interesso por ideias abstratas.' },
  { id: 'b21', factor: 'E', key: 1, text: 'Puxo conversa.' },
  { id: 'b22', factor: 'A', key: -1, text: 'Não me interesso pelos problemas dos outros.' },
  { id: 'b23', factor: 'C', key: 1, text: 'Resolvo minhas tarefas logo.' },
  { id: 'b24', factor: 'N', key: 1, text: 'Me abalo com facilidade.' },
  { id: 'b25', factor: 'O', key: 1, text: 'Tenho ideias excelentes.' },
  { id: 'b26', factor: 'E', key: -1, text: 'Tenho pouco a dizer.' },
  { id: 'b27', factor: 'A', key: 1, text: 'Tenho um coração mole.' },
  { id: 'b28', factor: 'C', key: -1, text: 'Muitas vezes esqueço de guardar as coisas no lugar.' },
  { id: 'b29', factor: 'N', key: 1, text: 'Me chateio com facilidade.' },
  { id: 'b30', factor: 'O', key: -1, text: 'Não tenho uma boa imaginação.' },
  { id: 'b31', factor: 'E', key: 1, text: 'Converso com muitas pessoas diferentes em festas.' },
  { id: 'b32', factor: 'A', key: -1, text: 'Não me interesso de verdade pelos outros.' },
  { id: 'b33', factor: 'C', key: 1, text: 'Gosto de ordem.' },
  { id: 'b34', factor: 'N', key: 1, text: 'Meu humor muda muito.' },
  { id: 'b35', factor: 'O', key: 1, text: 'Entendo as coisas rapidamente.' },
  { id: 'b36', factor: 'E', key: -1, text: 'Não gosto de chamar atenção para mim.' },
  { id: 'b37', factor: 'A', key: 1, text: 'Reservo tempo para os outros.' },
  { id: 'b38', factor: 'C', key: -1, text: 'Fujo das minhas obrigações.' },
  { id: 'b39', factor: 'N', key: 1, text: 'Tenho mudanças de humor frequentes.' },
  { id: 'b40', factor: 'O', key: 1, text: 'Uso palavras difíceis.' },
  { id: 'b41', factor: 'E', key: 1, text: 'Não me importo de ser o centro das atenções.' },
  { id: 'b42', factor: 'A', key: 1, text: 'Sinto as emoções dos outros.' },
  { id: 'b43', factor: 'C', key: 1, text: 'Sigo um cronograma.' },
  { id: 'b44', factor: 'N', key: 1, text: 'Me irrito com facilidade.' },
  { id: 'b45', factor: 'O', key: 1, text: 'Passo tempo refletindo sobre as coisas.' },
  { id: 'b46', factor: 'E', key: -1, text: 'Fico em silêncio perto de desconhecidos.' },
  { id: 'b47', factor: 'A', key: 1, text: 'Deixo as pessoas à vontade.' },
  { id: 'b48', factor: 'C', key: 1, text: 'Sou exigente com a qualidade do que faço.' },
  { id: 'b49', factor: 'N', key: 1, text: 'Muitas vezes me sinto para baixo.' },
  { id: 'b50', factor: 'O', key: 1, text: 'Tenho muitas ideias.' },
];

export const LIKERT_LABELS = [
  'Nada a ver comigo',
  'Pouco a ver comigo',
  'Nem sim, nem não',
  'Tem a ver comigo',
  'Tem tudo a ver comigo',
] as const;
