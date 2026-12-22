import Link from 'next/link';
import React from 'react';
import { useRouter } from 'next/router';
import Sidebar from './Sidebar';
import { contact, elsewhere } from '@/lib/site';

type LayoutProps = {
  children: React.ReactNode;
};

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const router = useRouter();

  // The 404 page is a full-bleed scene of its own.
  if (router.pathname === '/404') return <main>{children}</main>;

  const home = router.pathname === '/';

  return (
    <div className={`frame ${home ? 'frame--home' : ''}`}>
      <main className="main">{children}</main>
      <Sidebar home={home} />
      {/* On small screens the side column is a top bar, so these move down here. */}
      <footer className="site-foot">
        <Link href="/impressum">Impressum</Link>
        <nav aria-label="Elsewhere">
          <a href={contact.href} aria-label={contact.label}>
            {contact.icon}
          </a>
          {elsewhere.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noreferrer" aria-label={l.label}>
              {l.icon}
            </a>
          ))}
        </nav>
      </footer>
    </div>
  );
};

export default Layout;
