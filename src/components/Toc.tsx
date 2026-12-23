import React, { useEffect, useRef, useState } from 'react';
import type { TocItem } from '@/lib/toc';

// "On this page": the headings of the post being read, in the side column.
// The one the reader has reached is marked as they scroll.
const Toc: React.FC<{ items: TocItem[] }> = ({ items }) => {
  const [current, setCurrent] = useState<string | null>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      // The last heading that has passed the top part of the window.
      let reached: string | null = null;
      for (const item of items) {
        const heading = document.getElementById(item.id);
        if (heading && heading.getBoundingClientRect().top < 140) reached = item.id;
      }
      setCurrent(reached);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [items]);

  // When the list is too long to show whole, keep the current entry in sight.
  useEffect(() => {
    const ul = list.current;
    const link = ul?.querySelector<HTMLElement>('a[aria-current]');
    if (!ul || !link) return;
    const above = link.offsetTop - ul.offsetTop - ul.scrollTop;
    const below = above + link.offsetHeight - ul.clientHeight;
    if (above < 0) ul.scrollTop += above - 6;
    else if (below > 0) ul.scrollTop += below + 6;
  }, [current]);

  const top = Math.min(...items.map((item) => item.depth));

  return (
    <nav className="toc" aria-label="On this page">
      <h2>On this page</h2>
      <ul ref={list}>
        {items.map((item) => (
          <li key={item.id} className={item.depth > top ? 'toc-sub' : undefined}>
            <a href={`#${item.id}`} aria-current={current === item.id ? 'location' : undefined}>
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default Toc;
