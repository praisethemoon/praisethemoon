import Link from 'next/link';
import { useRouter } from 'next/router';
import React from 'react';
import Moon from './Moon';
import ThemeToggle from './ThemeToggle';
import Toc from './Toc';
import type { TocItem } from '@/lib/toc';
import { SYNODIC_MONTH_DAYS, phaseName, planetNearMoon, useMoonNow } from '@/lib/moon';
import { contact, elsewhere, home as homeLink, impressum, pages } from '@/lib/site';

type SidebarProps = {
  /** The landing page lists every link itself, so its column leaves them out. */
  home?: boolean;
  /** The headings of the post being read. Shown when there are enough to be worth a list. */
  toc?: TocItem[];
};

const Sidebar: React.FC<SidebarProps> = ({ home, toc }) => {
  const router = useRouter();
  // Known only in the browser, a moment after the page has loaded.
  const moon = useMoonNow();
  const neighbour = moon ? planetNearMoon(moon) : null;
  const isActive = (href: string) =>
    router.pathname === href || router.pathname.startsWith(href + '/');

  return (
    <aside className="side">
      <div className="side-inner">
        <Link href="/" className="side-moon" aria-label="praisethemoon, home">
          <Moon moon={moon} />
        </Link>
        {/* The chart's numbers. The space is kept while they load, so nothing jumps. */}
        <p className={`moon-meta ${moon ? 'is-on' : ''}`}>
          {moon && (
            <>
              {phaseName(moon.phase)} · {Math.round(moon.lit * 100)}% lit
              <br />
              {moon.distanceKm.toLocaleString('en-US')} km · day {(moon.phase * SYNODIC_MONTH_DAYS).toFixed(1)}
              <br />
              in {moon.sky.constellation}
              {neighbour && ` · near ${neighbour}`}
              {router.pathname !== '/moon' && (
                <>
                  <br />
                  <Link href="/moon" className="tag-link">
                    about this chart
                  </Link>
                </>
              )}
            </>
          )}
        </p>

        {toc && toc.length >= 3 && <Toc items={toc} />}

        {!home && (
          <>
            <nav aria-label="Pages">
              <h2>Pages</h2>
              <ul>
                {[homeLink, ...pages].map((p) => (
                  <li key={p.href} className={p === homeLink ? 'nav-home' : undefined}>
                    <Link href={p.href} aria-current={isActive(p.href) ? 'page' : undefined}>
                      {p.icon}
                      {p.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Elsewhere">
              <h2>Elsewhere</h2>
              <ul>
                <li>
                  <a href={contact.href}>
                    {contact.icon}
                    {contact.label}
                  </a>
                </li>
                {elsewhere.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} target="_blank" rel="noreferrer">
                      {l.icon}
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </>
        )}

        <section className="side-theme">
          <h2>Theme</h2>
          <ThemeToggle />
        </section>

        <div className="side-foot">
          <Link href={impressum.href} aria-current={isActive(impressum.href) ? 'page' : undefined}>
            {impressum.icon}
            {impressum.label}
          </Link>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
