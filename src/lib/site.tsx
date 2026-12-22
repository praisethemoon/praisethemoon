import React from 'react';
import { FaGithub, FaLinkedin, FaYoutube } from 'react-icons/fa';
import { CodeIcon, HomeIcon, MailIcon, PersonIcon, PostIcon, ScalesIcon } from '@/components/Icons';

export type SiteLink = {
  label: string;
  /** Shown in place of the label where there is room for the full handle. */
  handle?: string;
  href: string;
  icon: React.ReactNode;
};

export const CONTACT_EMAIL = 'doit@praisethemoon.org';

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
];
