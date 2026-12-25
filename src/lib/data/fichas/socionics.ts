import { SOCIONICS_BY_MBTI } from '../../mbti';
import { ELEMENT_TEXT, modelA, POSITIONS, relationOf, RELATIONS, type RelationId } from '../../socionics';
import type { Ficha, SocioElement } from '../../types';
import { TIPOS_COMUNIDADE } from './socionics-comunidade';

interface SocioEntry {
  code: string;
  letters: string;
  nickname: string;
  quadra: 'Alfa' | 'Beta' | 'Gama' | 'Delta';
  base: string;
  creative: string;
  text: string;
}

const QUADRA_TEXT: Record<SocioEntry['quadra'], string> = {
  Alfa: 'valoriza ideias, conforto, alegria compartilhada e debate leve',
  Beta: 'valoriza intensidade, hierarquia, causas coletivas e emoção compartilhada',
  Gama: 'valoriza pragmatismo, independência, eficiência e relações pessoais sinceras',
  Delta: 'valoriza trabalho bem feito, harmonia, bem-estar e desenvolvimento pessoal',
};

export const SOCIONICS: SocioEntry[] = [
  { code: 'ILE', letters: 'ENTp', nickname: 'Dom Quixote', quadra: 'Alfa', base: 'Ne', creative: 'Ti', text: 'Inventor de possibilidades, curioso e anticonvencional. Adora ideias novas e explicações gerais, e descuida da rotina e do conforto.' },
  { code: 'SEI', letters: 'ISFp', nickname: 'Dumas', quadra: 'Alfa', base: 'Si', creative: 'Fe', text: 'Mediador do bem-estar: cria conforto, leveza e bom humor, e é sensível ao ritmo do corpo e ao clima agradável.' },
  { code: 'ESE', letters: 'ESFj', nickname: 'Hugo', quadra: 'Alfa', base: 'Fe', creative: 'Si', text: 'Entusiasta e acolhedor: anima ambientes, cuida das pessoas e organiza o conforto coletivo com energia.' },
  { code: 'LII', letters: 'INTj', nickname: 'Robespierre', quadra: 'Alfa', base: 'Ti', creative: 'Ne', text: 'Analista de sistemas e princípios: busca coerência, justiça formal e explicações gerais; reservado e independente.' },
  { code: 'EIE', letters: 'ENFj', nickname: 'Hamlet', quadra: 'Beta', base: 'Fe', creative: 'Ni', text: 'Mentor dramático: expressa emoções com intensidade, mobiliza pessoas para causas e tem senso de tempo e destino.' },
  { code: 'LSI', letters: 'ISTj', nickname: 'Maxim Gorki', quadra: 'Beta', base: 'Ti', creative: 'Se', text: 'Inspetor da ordem: estrutura, regras e disciplina; firme, metódico e leal a sistemas que fazem sentido.' },
  { code: 'SLE', letters: 'ESTp', nickname: 'Zhukov', quadra: 'Beta', base: 'Se', creative: 'Ti', text: 'Marechal: lê poder e território, age com força e estratégia de curto prazo; gosta de desafio e competição.' },
  { code: 'IEI', letters: 'INFp', nickname: 'Yesenin', quadra: 'Beta', base: 'Ni', creative: 'Fe', text: 'Lírico: intuitivo, sensível ao tempo e ao clima emocional; inspira e capta tendências, mas evita esforço bruto.' },
  { code: 'SEE', letters: 'ESFp', nickname: 'Napoleão', quadra: 'Gama', base: 'Se', creative: 'Fi', text: 'Político: sabe influenciar pessoas e conquistar espaço; carismático, direto e atento às relações pessoais.' },
  { code: 'ILI', letters: 'INTp', nickname: 'Balzac', quadra: 'Gama', base: 'Ni', creative: 'Te', text: 'Crítico: prevê desdobramentos, avalia riscos e economiza esforço; cético, irônico e observador.' },
  { code: 'LIE', letters: 'ENTj', nickname: 'Jack London', quadra: 'Gama', base: 'Te', creative: 'Ni', text: 'Empreendedor: foco em eficiência, oportunidade e risco calculado; ativo, prático e voltado ao futuro.' },
  { code: 'ESI', letters: 'ISFj', nickname: 'Dreiser', quadra: 'Gama', base: 'Fi', creative: 'Se', text: 'Guardião: julga relações com firmeza ética, é leal e protege os seus; seletivo e exigente em confiança.' },
  { code: 'LSE', letters: 'ESTj', nickname: 'Stierlitz', quadra: 'Delta', base: 'Te', creative: 'Si', text: 'Administrador: organiza, executa e cuida da qualidade e do conforto prático; trabalhador e confiável.' },
  { code: 'EII', letters: 'INFj', nickname: 'Dostoiévski', quadra: 'Delta', base: 'Fi', creative: 'Ne', text: 'Humanista: sensível à ética das relações, compreensivo e atento ao potencial das pessoas.' },
  { code: 'IEE', letters: 'ENFp', nickname: 'Huxley', quadra: 'Delta', base: 'Ne', creative: 'Fi', text: 'Psicólogo: percebe talentos e possibilidades nas pessoas e conecta gente e ideias com leveza.' },
  { code: 'SLI', letters: 'ISTp', nickname: 'Gabin', quadra: 'Delta', base: 'Si', creative: 'Te', text: 'Artesão: busca conforto, eficiência e habilidade manual; calmo, independente e econômico em energia.' },
];

const MBTI_BY_SOCIONICS: Record<string, string> = Object.fromEntries(
  Object.entries(SOCIONICS_BY_MBTI).map(([mbti, socio]) => [socio, mbti]),
);

export function socionicsEntry(code: string): SocioEntry | undefined {
  return SOCIONICS.find((s) => s.code === code);
}

/** Uma linha por relação: "Dual · SEI (Dumas): …". */
function relationBullets(code: string): string[] {
  return (Object.keys(RELATIONS) as RelationId[]).flatMap((id) =>
    SOCIONICS.filter((x) => relationOf(code, x.code) === id).map(
      (x) => `${RELATIONS[id].name} · ${x.code} (${x.nickname}): ${RELATIONS[id].text}`,
    ),
  );
}

export const SOCIONICS_FICHAS: Ficha[] = SOCIONICS.map((s) => {
  const extra = TIPOS_COMUNIDADE[s.code];
  const mbti = MBTI_BY_SOCIONICS[s.code];
  const sameQuadra = SOCIONICS.filter((x) => x.quadra === s.quadra && x.code !== s.code);
  return {
    slug: `socionics-${s.code.toLowerCase()}`,
    system: 'socionics',
    code: s.code,
    title: s.nickname,
    tagline: `${s.letters} · Quadra ${s.quadra}`,
    summary: s.text,
    facts: [
      { label: 'Sigla na Sociônica', value: s.letters },
      { label: 'Função base / criativa', value: `${s.base} / ${s.creative}` },
      { label: 'Quadra', value: `${s.quadra} — ${QUADRA_TEXT[s.quadra]}` },
      { label: 'MBTI pelas funções', value: mbti },
    ],
    sections: [
      { heading: 'Retrato', fontes: ['perfis-filatova', 'perfis-gulenko'], paragraphs: extra.retrato },
      { heading: 'Sinais no dia a dia', fontes: ['perfis-gulenko', 'perfis-filatova'], bullets: extra.sinais },
      {
        heading: 'Onde os autores discordam',
        fontes: ['perfis-filatova', 'perfis-gulenko', ...(extra.divergencia.includes('Meged') ? ['subtipos-meged-ovcharov'] : [])],
        paragraphs: [extra.divergencia],
      },
      {
        heading: 'Dois subtipos',
        fontes: ['subtipos-meged-ovcharov'],
        paragraphs: ['Meged e Ovcharov dividem cada tipo em dois, conforme a função que aparece mais: a Base ou a Criativa.'],
        bullets: [s.base, s.creative].map(
          (el, i) => `Reforço em ${ELEMENT_TEXT[el as SocioElement].name} (${el}): ${extra.subtipos[i]}`,
        ),
      },
      {
        heading: 'As 8 funções no Modelo A',
        fontes: ['sociotype'],
        bullets: modelA(s.code).map((el, i) => {
          const p = POSITIONS[i];
          return `${i + 1}ª · ${p.name} (${p.block}): ${ELEMENT_TEXT[el].name} (${el}). ${p.text[0].toUpperCase()}${p.text.slice(1)}.`;
        }),
      },
      {
        heading: 'Relações com outros tipos',
        fontes: ['wikisocion-relacoes'],
        bullets: relationBullets(s.code),
        paragraphs: [
          'São as quatro relações mais comentadas. Nem os autores concordam entre si: R. K. Sedih conta que, em anos de observação, quase não viu o conflito clássico e o põe no mesmo nível de conforto da ativação.',
        ],
      },
      {
        heading: 'Sobre a correspondência com o MBTI',
        paragraphs: [
          `Pelas duas primeiras funções (${s.base}–${s.creative}), este tipo corresponde ao ${mbti}. Parte da comunidade usa outra regra, que compara só as letras — e, para tipos introvertidos, as duas regras dão resultados diferentes. Sociônica e MBTI são teorias distintas: a correspondência é aproximada.`,
        ],
      },
      {
        heading: 'Leia com cautela',
        paragraphs: [
          'A Sociônica foi criada pela lituana Aušra Augustinavičiūtė nos anos 1970, a partir da tipologia de Jung (1921) e — segundo a própria autora — do conceito de metabolismo da informação do psiquiatra polonês Antoni Kępiński. Quase toda a literatura vem de fundadores e seguidores, e os poucos estudos que encontramos são de autores da própria área: não encontramos estudos independentes de confiabilidade ou validade, nem testes controlados das relações entre tipos.',
        ],
      },
    ],
    related: [`funcao-${s.base.toLowerCase()}`, `funcao-${s.creative.toLowerCase()}`, ...sameQuadra.map((x) => `socionics-${x.code.toLowerCase()}`)],
  };
});
