'use client';

import Image from 'next/image';
import Link from 'next/link';
import { homeAction } from '@/lib/home-state';
import { SITE } from '@/lib/site';
import { HeroMarks, Icon, Underline } from './art';
import { useModuleStatus } from './useModuleStatus';

export function HomeHero() {
  const action = homeAction(useModuleStatus());
  return (
    <section className="hero" aria-labelledby="titulo-capa">
      <div>
        <p className="mast">{SITE.name}</p>
        <h1 id="titulo-capa">
          Como você <br />
          <span className="hand">
            funciona?
            <Underline />
          </span>
        </h1>
        <p className="lead">
          Explore sua personalidade em quatro testes, com a chance real de cada resultado, e reúna tudo em um só dossiê.
        </p>
        <div className="btn-row">
          <Link href={action.href} className="btn btn-primary">
            <Icon name="paw" />
            {action.label}
          </Link>
        </div>
        <p className="hero-note">Autoconhecimento, não diagnóstico psicológico.</p>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="moon" />
        <HeroMarks />
        <div className="hero-cat">
          <Image src="/marca/gato.webp" alt="" width={900} height={900} priority sizes="(max-width: 730px) 250px, 460px" />
        </div>
      </div>
    </section>
  );
}
