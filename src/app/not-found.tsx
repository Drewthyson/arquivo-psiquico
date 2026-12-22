import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container narrow" style={{ padding: '56px 16px' }}>
      <span className="stamp">Não arquivado</span>
      <h1 style={{ marginTop: 24 }}>Esta página não está no arquivo.</h1>
      <p>O endereço pode ter mudado, ou o link do dossiê foi apagado por quem o criou.</p>
      <div className="btn-row">
        <Link href="/" className="btn btn-primary">
          Ir para o início
        </Link>
        <Link href="/teste" className="btn">
          Fazer os testes
        </Link>
      </div>
    </div>
  );
}
