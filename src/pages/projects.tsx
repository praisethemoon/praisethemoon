import React from 'react';
import Seo from '@/components/Seo';
import Link from 'next/link';
import Image from 'next/image';
import PageHeader from '@/components/PageHeader';

type Project = {
  name: string;
  tagline: string;
  description: string;
  href: string;
  external: boolean;
  icon: string;
};

const projects: Project[] = [
  {
    name: 'Type-C',
    tagline: 'a type-safe general purpose concurrent programming language',
    description:
      'Type-C is a statically typed programming language designed for safe and efficient concurrent programming.',
    href: 'https://typec.sh',
    external: true,
    icon: '/images/projects/type-c.png',
  },
  {
    name: 'procode',
    tagline: 'my toolkit for working with AI coding agents',
    description:
      'An edit recorder that saves every agent edit with its intent, a task and review board, and a local knowledge base with semantic search, all bundled as a VS Code extension.',
    href: 'https://github.com/praisethemoon/procode',
    external: true,
    icon: '/images/projects/procode.png',
  },
  {
    name: 'MoonPiano',
    tagline: 'practice piano in the browser',
    description:
      'A piano practice app — MIDI in, instant feedback, no fuss.',
    href: 'https://moonpiano.io',
    external: true,
    icon: '/images/projects/moonpiano.png',
  },
];

const Projects: React.FC = () => {
  return (
    <>
      <Seo title="praisethemoon — projects" description="things I've made" path="/projects" />

      <PageHeader title="Projects" subtitle="things I've made" />

      <div className="mt-10">
        {projects.map((p) => {
          const host = p.href.replace(/^https?:\/\//, '');
          return (
            <article key={p.name} className="entry proj">
              <Image className="picon" src={p.icon} alt="" width={128} height={128} />
              <div className="pbody">
                <div className="entry-head">
                  <h2 className="entry-title">
                    {p.external ? (
                      <a href={p.href} target="_blank" rel="noreferrer" className="lk ext stretched">
                        {p.name}
                      </a>
                    ) : (
                      <Link href={p.href} className="lk stretched">
                        {p.name}
                      </Link>
                    )}
                  </h2>
                  {p.external && <span className="dates">{host}</span>}
                </div>
                <p className="company">{p.tagline}</p>
                <p>{p.description}</p>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
};

export default Projects;
