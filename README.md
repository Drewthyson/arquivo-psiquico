# Gato Soquete · Arquivo Psíquico, Ed. #02

Almanaque independente de tipologia — Big Five, Eneagrama, Sociônica, Psicosofia e Signos, nessa ordem de
evidência científica — com **selo de evidência de A a E em cada ficha**, **origem à vista em cada fonte** (estudo,
autor da teoria, site, fórum ou dedução nossa; todo DOI checado no Crossref) e **a probabilidade real de cada resultado**, em vez de rótulos com falsa certeza.

**No ar:** <https://arquivo-psiquico.vercel.app>

## O que este projeto faz diferente

| Problema comum em testes online | Como este site resolve |
| --- | --- |
| Porcentagens de confiança que se contradizem | Uma única medida: a probabilidade de cada hipótese, calculada a partir das respostas |
| Um sistema “corrige” o outro para parecer coerente | Cada módulo é calculado sozinho; Sociônica × Big Five é só um comentário |
| Perguntas diferentes a cada vez | Conjunto fixo por versão; só a posição das opções é embaralhada |
| Clicar sempre na mesma opção gera um tipo “confiante” | Alertas de pressa, padrão repetitivo, aquiescência e autoimagem |
| Empate técnico vira resultado definitivo | O resultado mostra os dois tipos (“LSI ou SLI?”) e o veredito diz “inconclusivo” |
| Dados presos no navegador | Exportar / importar arquivo e link opcional, com exclusão pelo próprio usuário |
| Resultado calculado no navegador e aceito pelo servidor | O servidor recalcula tudo a partir das respostas brutas |

## Stack (tudo no plano gratuito)

- **Next.js 16** (App Router) + React 19 + TypeScript — hospedado na **Vercel** (Hobby).
- **Supabase** (Postgres) — opcional; só é usado para links compartilháveis, retorno dos usuários e médias da
  comunidade. Sem ele, o site funciona inteiro no navegador.
- **Motion** para três animações (entrada do gato na capa, carimbo do certificado e filtros do acervo). O resto é CSS,
  em `src/app/globals.css`, onde ficam também as cores e fontes da marca.
- **Vitest** para os testes do motor de pontuação e do conteúdo.

## Rodar no computador

Requer Node.js 20.9 ou mais novo.

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # testes automáticos
npm run typecheck  # checagem de tipos
npm run build      # build de produção (aplica o esquema do banco se houver variáveis)
```

Para testar os recursos online localmente, copie `.env.example` para `.env.local` e preencha com os dados do seu
projeto Supabase. **Nunca faça commit de `.env.local`.**

## Publicar (GitHub → Vercel → Supabase)

1. Envie o repositório para o GitHub.
2. Na Vercel: **Add New → Project → Import** o repositório. Framework: Next.js (detectado sozinho).
3. No Supabase, crie um projeto **só para este site** (não reaproveite o banco de outro sistema: a chave do servidor
   tem acesso total ao projeto). Sugestão: região São Paulo, Data API ligada e “Grant API access to new tables
   automatically” desligado — o `schema.sql` concede só o que o servidor usa.
4. No Supabase, **Settings → Integrations → Vercel → Add new project connection**: ligue o projeto do Supabase ao
   projeto da Vercel. As variáveis (`SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `POSTGRES_URL_NON_POOLING`…) são copiadas
   sozinhas — ninguém precisa colar chave nenhuma.
5. Faça um novo deploy (ou um `git push`). O build roda `scripts/migrate.mjs`, que cria as tabelas.
6. Confira `https://SEU-SITE.vercel.app/api/health` — deve responder `"db":"ok"`.

As funções rodam em São Paulo (`"regions": ["gru1"]` no `vercel.json`), perto do banco. Se o banco ficar em outra
região, troque para a região da Vercel mais próxima dele.

Se o passo 5 não conseguir criar as tabelas, cole o conteúdo de [`supabase/schema.sql`](supabase/schema.sql) no
**SQL Editor** do Supabase e rode. O script é idempotente.

O arquivo `vercel.json` agenda uma chamada diária a `/api/health`, o que mantém o projeto gratuito do Supabase ativo
(projetos sem uso por 7 dias são pausados).

## Segurança e privacidade

- As tabelas têm **RLS ativado sem políticas**: as chaves públicas não acessam nada. Só o servidor, com a chave
  secreta (nunca exposta ao navegador), lê e grava.
- Respostas individuais só são guardadas com consentimento explícito (caixa desmarcada por padrão).
- O link de exclusão usa um código secreto de 32 caracteres; o banco guarda apenas o hash SHA-256.
- Corpo das requisições limitado, validação estrita das respostas, limite de envios por IP (sem gravar o IP).
- Cabeçalhos de segurança em `next.config.ts`.

## Editar perguntas ou o cálculo

As perguntas ficam em `src/lib/data/questions/` e o cálculo em `src/lib/scoring/`.
**Sempre que mudar perguntas, altere a `version` do módulo em `src/lib/modules.ts`.** Isso invalida
progresso e resultados antigos no navegador, em vez de misturar versões. Se for a Sociônica, troque também a versão
na visão `socionics_norms` de `supabase/schema.sql`. Depois rode `npm test`.

Se mudar só o cálculo e as respostas continuarem valendo, mantenha a `version`: o navegador refaz a conta a partir das
respostas, e ninguém precisa refazer o teste. Links já salvos continuam mostrando o número do dia em que foram criados.

### Teste de Sociônica

São 48 escolhas entre duas frases: metade sobre o que sai fácil, metade sobre o que pesa mais. O modelo (funções, posições
e tipos) está em `src/lib/socionics.ts` e a conta em `src/lib/scoring/socionics.ts`. As frases são nossas e partem das
descrições da comunidade listadas em `SOCIO_FONTES`. Quando 100 pessoas autorizarem o uso
das respostas, a calibração (`src/lib/calibration.ts`) entra sozinha. O teste de MBTI saiu do site e as fichas dele
saíram da lista do acervo (`ACERVO_FICHAS`); as páginas abrem pelo resultado, que mostra o tipo equivalente.

### Teste de Eneagrama

São 48 pares de motivos para a mesma situação, com “Não sei” no meio: 36 comparam dois tipos (cada par aparece uma vez) e
12 comparam dois instintos (cada par, quatro vezes). A conta está em `src/lib/scoring/eneagrama.ts` e depende desse
equilíbrio: ao trocar uma frase, mantenha os dois alvos do par. `tests/eneagrama.test.ts` confere o equilíbrio e, com
pessoas simuladas, se a chance mostrada combina com o acerto.

### Teste de Psicosofia

São 48 pares que comparam a mesma atitude em duas áreas (Vontade, Lógica, Emoção, Física): 12 para cada uma das quatro
posições, e cada par de áreas aparece duas vezes por posição, uma de cada lado. A conta está em `src/lib/scoring/ap.ts` e
usa a mesma base do Eneagrama (`src/lib/scoring/pairs.ts`). `tests/psicosofia.test.ts` faz as mesmas conferências.

## Acrescentar uma fonte ou ampliar uma ficha

Qualquer fonte pode entrar em `src/lib/data/fontes.ts`. O `kind` define a etiqueta de origem; site e fórum pedem `url`,
`note` e `role: 'teoria'`, porque contam o que a comunidade diz e não mexem no selo. Na ficha, cada parte cita as suas
fontes em `fontes` (ids) e marca `deducao: true` quando a conclusão é nossa. Os textos dos 16 tipos ficam em
`src/lib/data/fichas/socionics-comunidade.ts`; os do Eneagrama e dos instintos, em `eneagrama-comunidade.ts`; e os da
Psicosofia, em `ap-comunidade.ts`, na mesma pasta. Escreva com palavras próprias: nada de copiar ou traduzir trechos.

## Estrutura

```
src/
  app/                 páginas (acervo, fichas, testes, dossiê, metodologia…) e rotas de API
  components/          interface (questionário, dossiê, compartilhamento…)
  components/art.tsx   ícones e desenhos da marca (imagens em public/marca/)
  lib/
    certificate*.ts    textos e desenho do certificado dos quatro testes (o apelido nunca é salvo)
    avatar*.ts         gato personalizado do certificado: opções, cores e montagem das peças
    example.ts         pessoa fictícia do /exemplo
    data/              fichas, perguntas, glossário e fontes
    scoring/           estatística e pontuação de cada módulo
    socionics.ts       Modelo A: funções, posições, tipos e equivalente do MBTI
    calibration.ts     desconto das frases que atraem quase todo mundo
    modules.ts         registro dos módulos, validação e cálculo
    storage.ts         armazenamento local à prova de falhas
    share.ts           validação e recálculo do que vai para o servidor
supabase/schema.sql    esquema do banco
scripts/migrate.mjs    aplica o esquema no build
tests/                 testes automáticos
```

## Aviso

Conteúdo educativo e de autoconhecimento. Não é diagnóstico psicológico. MBTI e Myers-Briggs Type Indicator são
marcas da The Myers-Briggs Company; este projeto não tem afiliação com ela e não usa o instrumento oficial. Os itens do
Big Five vêm do International Personality Item Pool (IPIP), de domínio público.
