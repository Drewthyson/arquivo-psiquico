'use client';

import * as m from 'motion/react-m';
import Image from 'next/image';
import Link from 'next/link';
import { homeAction } from '@/lib/home-state';
import { SITE } from '@/lib/site';
import { HeroMarks, Icon, Underline } from './art';
import { MotionProvider } from './MotionProvider';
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
          <Link href="/exemplo" className="btn btn-link">
            <Icon name="card" />
            Ver exemplo
          </Link>
        </div>
        <p className="hero-note">Autoconhecimento, não diagnóstico psicológico.</p>
      </div>
      <div className="hero-art" aria-hidden="true">
        {/* Só escala e giro: sem JavaScript o gato aparece do mesmo jeito. */}
        <MotionProvider>
          <div className="moon" />
          <m.div
            className="hero-pop"
            initial={{ scale: 0.7, rotate: -8 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.16 }}
          >
            <HeroMarks />
          </m.div>
          <m.div
            className="hero-cat"
            initial={{ scale: 0.86, x: '5%', y: '-3%', rotate: -4 }}
            animate={{ scale: 1, x: 0, y: 0, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 15 }}
          >
            <Image
              src="/marca/gato.webp"
              alt=""
              width={900}
              height={900}
              priority
              sizes="(max-width: 730px) 250px, 460px"
            />
          </m.div>
        </MotionProvider>
      </div>
    </section>
  );
}
