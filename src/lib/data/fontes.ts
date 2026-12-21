export interface Fonte {
  ref: string;
  topic: 'MBTI e funções' | 'Big Five' | 'Eneagrama' | 'Socionics e Psicosofia' | 'Signos' | 'Método';
  note?: string;
}

export const FONTES: Fonte[] = [
  { topic: 'MBTI e funções', ref: 'Jung, C. G. (1921). Psychologische Typen. Zurique: Rascher. [Tipos Psicológicos]' },
  { topic: 'MBTI e funções', ref: 'Myers, I. B., & Myers, P. B. (1980). Gifts Differing: Understanding Personality Type. Davies-Black.' },
  { topic: 'MBTI e funções', ref: 'Keirsey, D. (1998). Please Understand Me II. Prometheus Nemesis.', note: 'Origem dos quatro temperamentos.' },
  { topic: 'MBTI e funções', ref: 'Beebe, J. (2017). Energies and Patterns in Psychological Type. Routledge.', note: 'Modelo de oito funções por posição.' },
  { topic: 'MBTI e funções', ref: 'McCrae, R. R., & Costa, P. T. (1989). Reinterpreting the Myers-Briggs Type Indicator from the perspective of the five-factor model of personality. Journal of Personality, 57(1), 17–40.', note: 'Relação entre os eixos do MBTI e o Big Five, usada na auditoria cruzada.' },
  { topic: 'MBTI e funções', ref: 'Pittenger, D. J. (2005). Cautionary comments regarding the Myers-Briggs Type Indicator. Consulting Psychology Journal: Practice and Research, 57(3), 210–221.', note: 'Críticas de confiabilidade e validade.' },
  { topic: 'Big Five', ref: 'Goldberg, L. R. (1992). The development of markers for the Big-Five factor structure. Psychological Assessment, 4(1), 26–42.', note: 'Origem dos 50 itens usados aqui.' },
  { topic: 'Big Five', ref: 'Goldberg, L. R., et al. (2006). The International Personality Item Pool and the future of public-domain personality measures. Journal of Research in Personality, 40(1), 84–96.' },
  { topic: 'Big Five', ref: 'Costa, P. T., & McCrae, R. R. (1992). Revised NEO Personality Inventory (NEO-PI-R) professional manual. PAR.', note: 'Nomes das facetas.' },
  { topic: 'Big Five', ref: 'Barrick, M. R., & Mount, M. K. (1991). The Big Five personality dimensions and job performance: A meta-analysis. Personnel Psychology, 44(1), 1–26.' },
  { topic: 'Big Five', ref: 'Poropat, A. E. (2009). A meta-analysis of the five-factor model of personality and academic performance. Psychological Bulletin, 135(2), 322–338.' },
  { topic: 'Big Five', ref: 'Kotov, R., Gamez, W., Schmidt, F., & Watson, D. (2010). Linking “big” personality traits to anxiety, depressive, and substance use disorders: A meta-analysis. Psychological Bulletin, 136(5), 768–821.' },
  { topic: 'Big Five', ref: 'Roberts, B. W., Walton, K. E., & Viechtbauer, W. (2006). Patterns of mean-level change in personality traits across the life course. Psychological Bulletin, 132(1), 1–25.' },
  { topic: 'Eneagrama', ref: 'Naranjo, C. (1994). Character and Neurosis: An Integrative View. Gateways.', note: 'Paixões, fixações e os 27 subtipos.' },
  { topic: 'Eneagrama', ref: 'Riso, D. R., & Hudson, R. (1999). The Wisdom of the Enneagram. Bantam.' },
  { topic: 'Eneagrama', ref: 'Hook, J. N., Hall, T. W., Davis, D. E., Van Tongeren, D. R., & Conner, M. (2021). The Enneagram: A systematic review of the literature and directions for future research. Journal of Clinical Psychology, 77(4), 865–883.', note: 'Estado da evidência científica.' },
  { topic: 'Socionics e Psicosofia', ref: 'Augustinavičiūtė, A. (anos 1970–80). Ensaios fundadores da Socionics e do Modelo A.' },
  { topic: 'Socionics e Psicosofia', ref: 'Afanasyev, A. (anos 1990). Синтаксис любви [Sintaxe do amor] — Psicosofia / Attitudinal Psyche.' },
  { topic: 'Signos', ref: 'Carlson, S. (1985). A double-blind test of astrology. Nature, 318, 419–425.' },
  { topic: 'Método', ref: 'Gelman, A., Carlin, J. B., Stern, H. S., Dunson, D. B., Vehtari, A., & Rubin, D. B. (2013). Bayesian Data Analysis (3ª ed.). CRC Press.', note: 'Base para as probabilidades a posteriori e a simulação de Monte Carlo.' },
];
