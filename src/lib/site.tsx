import React from 'react';
import { FaGithub, FaLinkedin, FaRss, FaYoutube } from 'react-icons/fa';
import { CodeIcon, HomeIcon, MailIcon, PersonIcon, PostIcon, ScalesIcon } from '@/components/Icons';

export type SiteLink = {
  label: string;
  /** Shown in place of the label where there is room for the full handle. */
  handle?: string;
  href: string;
  icon: React.ReactNode;
};

export const CONTACT_EMAIL = 'doit@praisethemoon.org';

// Where the site lives, for links that must be absolute (the feed, link previews).
// scripts/generate.mjs has its own copy of these three.
export const SITE_URL = 'https://praisethemoon.org';
export const SITE_NAME = 'praisethemoon';
export const TAGLINE = 'moon — a quiet hill, a louder sky.';

/** The landing page. Listed in the side column, not on the landing page itself. */
export const home: SiteLink = { label: 'Home', href: '/', icon: <HomeIcon /> };

export const impressum: SiteLink = { label: 'Impressum', href: '/impressum', icon: <ScalesIcon /> };

export const pages: SiteLink[] = [
  { label: 'Blog', href: '/blog', icon: <PostIcon /> },
  { label: 'Projects', href: '/projects', icon: <CodeIcon /> },
  { label: 'About', href: '/about', icon: <PersonIcon /> },
];

export const contact: SiteLink = {
  label: 'Contact',
  href: `mailto:${CONTACT_EMAIL}`,
  icon: <MailIcon />,
};

export const elsewhere: SiteLink[] = [
  {
    label: 'GitHub',
    handle: 'github.com/praisethemoon',
    href: 'https://github.com/praisethemoon',
    icon: <FaGithub className="ic" aria-hidden="true" />,
  },
  {
    label: 'LinkedIn',
    handle: 'in/praisethemoon',
    href: 'https://linkedin.com/in/praisethemoon',
    icon: <FaLinkedin className="ic" aria-hidden="true" />,
  },
  {
    label: 'YouTube',
    handle: '@moon-writes-code',
    href: 'https://www.youtube.com/@moon-writes-code',
    icon: <FaYoutube className="ic" aria-hidden="true" />,
  },
  {
    // The blog as a feed, for feed readers (made by scripts/generate.mjs).
    label: 'RSS',
    handle: 'feed.xml',
    href: '/feed.xml',
    icon: <FaRss className="ic" aria-hidden="true" />,
  },
];
