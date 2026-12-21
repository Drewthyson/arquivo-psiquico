import type { Metadata } from 'next';
import { FONTES, type Fonte } from '@/lib/data/fontes';

export const metadata: Metadata = {
  title: 'Fontes',
  description: 'Referências bibliográficas usadas nas fichas, nos testes e na metodologia.',
};

const ORDER: Fonte['topic'][] = ['Método', 'Big Five', 'MBTI e funções', 'Eneagrama', 'Socionics e Psicosofia', 'Signos'];

export default function FontesPage() {
  return (
    <div className="container narrow">
      <section style={{ marginTop: 36 }}>
        <div className="kicker">
          <span className="tag tag-pink">[ Bibliografia ]</span>
          <span className="tag">{FONTES.length} referências</span>
        </div>
        <h1>Fontes</h1>
        <p>
          Os textos das fichas são resumos originais escritos a partir destas obras. Quando um sistema não tem pesquisa
          empírica sólida, a ficha diz isso no selo.
        </p>
      </section>
      {ORDER.map((topic) => {
        const items = FONTES.filter((f) => f.topic === topic);
        if (!items.length) return null;
        return (
          <section key={topic}>
            <h2>{topic}</h2>
            <ul className="ref-list">
              {items.map((f) => (
                <li key={f.ref}>
                  {f.ref}
                  {f.note && <span className="note">{f.note}</span>}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
