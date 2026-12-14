import React from 'react';
import Head from 'next/head';
import HeroBanner from '@/components/HeroBanner';

const Impressum: React.FC = () => {
  return (
    <div className="starfield-bg min-h-[calc(100vh-4rem)]">
      <Head>
        <title>Impressum</title>
      </Head>

      <HeroBanner title="Impressum" subtitle="legal notice" />

      <article
        lang="de"
        className="max-w-2xl mx-auto px-6 pt-16 pb-24 text-moon-silver/90 text-lg leading-relaxed"
      >
        <section>
          <h2 className="font-pixel text-2xl md:text-3xl mb-3 text-moon-glow">
            Angaben gemäß § 5 DDG
          </h2>
          <address className="not-italic border-l border-moon-silver/15 pl-4">
            Soulaymen Chouri
            <br />
            c/o Autorenglück #72246
            <br />
            Albert-Einstein-Straße 47
            <br />
            02977 Hoyerswerda
            <br />
            Deutschland
          </address>
        </section>

        <section className="mt-12">
          <h2 className="font-pixel text-2xl md:text-3xl mb-3 text-moon-glow">
            Kontakt
          </h2>
          <p className="border-l border-moon-silver/15 pl-4">
            E-Mail:{' '}
            <a href="mailto:doit@praisethemoon.org" className="underline hover:text-moon-glow">
              doit@praisethemoon.org
            </a>
          </p>
        </section>
      </article>
    </div>
  );
};

export default Impressum;
