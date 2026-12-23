import React from 'react';
import Seo from '@/components/Seo';
import PageHeader from '@/components/PageHeader';

type Section = {
  cmd: string;
  body: React.ReactNode;
};

const sections: Section[] = [
  {
    cmd: 'whoami',
    body: (
      <>
        <p>I&apos;m Soulaymen Chouri.</p>
        <p className="mt-4">
          Online, I go by{' '}
          <b className="font-bold">praisethemoon</b>{' '}
          — most people just call me{' '}
          <b className="font-bold">moon</b>.
        </p>
      </>
    ),
  },
  {
    cmd: 'whatdoido',
    body: (
      <p>
        I&apos;m a software engineer. Most of my time goes into learning, coding
        random (or not so random) things. I have an obsession with performance
        for some reason, and I like to push things to their limits.
      </p>
    ),
  },
  {
    cmd: 'whereami',
    body: (
      <p>
        I grew up in Tunisia, where I studied and graduated. I now live and work
        in Germany.
      </p>
    ),
  },
  {
    cmd: 'whymoon',
    body: (
      <p>
        Dark Souls fan.
      </p>
    ),
  },
];

const About: React.FC = () => {
  return (
    <>
      <Seo title="About" description="who is moon?" path="/about" />

      <PageHeader title="About" subtitle="who is moon?" />

      <article>
        {sections.map((s) => (
          <section key={s.cmd}>
            <h2 className="sec sec--cmd">
              <span className="prompt select-none">$</span>
              {s.cmd}
            </h2>
            {s.body}
          </section>
        ))}
      </article>
    </>
  );
};

export default About;
