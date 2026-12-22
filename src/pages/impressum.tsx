import React from 'react';
import Head from 'next/head';
import PageHeader from '@/components/PageHeader';

const Impressum: React.FC = () => {
  return (
    <>
      <Head>
        <title>Impressum</title>
      </Head>

      <PageHeader title="Impressum" subtitle="legal notice" />

      <article lang="de">
        <section>
          <h2 className="sec">Angaben gemäß § 5 DDG</h2>
          <address className="not-italic">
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

        <section>
          <h2 className="sec">Kontakt</h2>
          <p>
            E-Mail:{' '}
            <a href="mailto:doit@praisethemoon.org" className="lk">
              doit@praisethemoon.org
            </a>
          </p>
        </section>
      </article>
    </>
  );
};

export default Impressum;
