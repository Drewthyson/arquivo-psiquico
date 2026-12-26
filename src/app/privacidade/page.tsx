import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Privacidade',
  description: 'O que fica no seu navegador, o que vai para o servidor (só se você pedir) e como apagar tudo.',
};

export default function PrivacidadePage() {
  return (
    <div className="container narrow prose">
      <section className="page-head">
        <p className="mast">Privacidade · LGPD</p>
        <h1>Privacidade</h1>
        <p className="lead">
          Resumo: <span className="hl">você pode usar o site inteiro sem enviar nada para lugar nenhum</span>. Não há
          cadastro, anúncios, cookies de rastreamento nem ferramentas de análise de terceiros.
        </p>
      </section>

      <section>
        <h2>O que fica no seu navegador</h2>
        <p>
          Suas respostas, o progresso de cada módulo e os resultados ficam no armazenamento local do navegador
          (localStorage), assim como o gato que você montar para o certificado. Ao refazer um teste, o resultado anterior
          também fica guardado ali, até 10 por teste, e ele não entra no link. Nada disso sai do seu aparelho, a menos que
          você gere um link ou envie um retorno. Para apagar,
          use “Apagar tudo deste navegador” no <Link href="/resultado">seu dossiê</Link> ou limpe os dados do site no
          navegador.
        </p>
      </section>

      <section>
        <h2>Se você gerar um link</h2>
        <ul>
          <li>
            O servidor guarda os <strong>resultados calculados</strong> (tipos, probabilidades, alertas de qualidade) e a
            data. Não pedimos nome, e-mail nem qualquer dado de identificação.
          </li>
          <li>
            As <strong>respostas individuais</strong> só são guardadas se você marcar a caixa de autorização para
            pesquisa. Elas servem para calcular as médias da comunidade, calibrar o
            teste de Sociônica e melhorar as perguntas.
          </li>
          <li>Qualquer pessoa que tiver o link consegue ver o dossiê. O link não aparece em buscadores.</li>
          <li>
            Você pode apagar o dossiê do servidor a qualquer momento pelo botão “Apagar do servidor”, usando o código de
            exclusão que fica guardado no seu navegador. Sem esse código não temos como confirmar que o link é seu — por
            isso, guarde-o se quiser apagar de outro aparelho.
          </li>
        </ul>
      </section>

      <section>
        <h2>Se você enviar um retorno</h2>
        <p>
          Guardamos o módulo, o código do resultado, a avaliação (bateu / mais ou menos / não bateu) e o texto opcional
          que você escrever. Não escreva dados pessoais no comentário.
        </p>
      </section>

      <section>
        <h2>Onde os dados ficam</h2>
        <p>
          O site é hospedado na Vercel e o banco de dados é um projeto Supabase (PostgreSQL), acessado apenas pelo
          servidor do site — o navegador nunca recebe a chave do banco. O endereço de IP é usado só momentaneamente para
          limitar abusos e não é gravado.
        </p>
      </section>

      <section>
        <h2>Seus direitos</h2>
        <p>
          Pela Lei Geral de Proteção de Dados (Lei 13.709/2018), você pode pedir acesso, correção ou exclusão de dados. Como
          o site não coleta identificação, a forma mais direta de exercer esses direitos é apagar o dossiê pelo botão do
          seu navegador.
          {SITE.repo ? (
            <>
              {' '}
              Dúvidas podem ser abertas no <a href={`${SITE.repo}/issues`}>repositório público do projeto</a>.
            </>
          ) : null}
        </p>
        <p className="muted">Última atualização: dezembro de 2026.</p>
      </section>
    </div>
  );
}
