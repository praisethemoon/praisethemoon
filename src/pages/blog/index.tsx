import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import PostEntry from '@/components/PostEntry';
import Seo from '@/components/Seo';
import { getAllPosts, getAllTags, type BlogPost } from '@/lib/posts';
import type { Tag } from '@/lib/tags';

type YearGroup = { label: string; posts: BlogPost[] };

/** A run of years as a heading: 2025, or 2020–22 for several. */
const span = (from: number, to: number) => (from === to ? String(from) : `${from}–${String(to).slice(-2)}`);

// Posts arrive newest first; group them under their year, like CV sections.
// Years with no post between two that have some get a section of their own,
// with nothing in it: a run of them is one section.
const byYear = (posts: BlogPost[]) => {
  const groups: YearGroup[] = [];
  let lastYear: number | null = null;
  for (const post of posts) {
    const year = Number(String(post.date).slice(0, 4));
    if (year === lastYear) {
      groups[groups.length - 1].posts.push(post);
      continue;
    }
    if (lastYear !== null && lastYear - year > 1) groups.push({ label: span(year + 1, lastYear - 1), posts: [] });
    groups.push({ label: String(year), posts: [post] });
    lastYear = year;
  }
  return groups;
};

/** The words of every post, from /search.json (scripts/generate.mjs). Fetched when the search box is first used. */
type Texts = Record<string, string>;

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** A few words either side of the first place a search term appears, with the terms marked. */
function excerptAround(text: string, terms: string[]): React.ReactNode {
  const lower = text.toLowerCase();
  const at = Math.min(...terms.map((term) => lower.indexOf(term)).filter((i) => i >= 0));
  if (!Number.isFinite(at)) return null;
  const from = Math.max(0, at - 90);
  const to = Math.min(text.length, at + 170);
  const piece = `${from > 0 ? '…' : ''}${text.slice(from, to).trim()}${to < text.length ? '…' : ''}`;
  const parts = piece.split(new RegExp(`(${terms.map(escapeRegExp).join('|')})`, 'gi'));
  return parts.map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

const BlogIndex: React.FC<{ posts: BlogPost[]; tags: Tag[] }> = ({ posts, tags }) => {
  const [query, setQuery] = useState('');
  const [texts, setTexts] = useState<Texts | null>(null);
  const asked = useRef(false);
  const input = useRef<HTMLInputElement>(null);

  const loadTexts = () => {
    if (asked.current) return;
    asked.current = true;
    fetch('/search.json')
      .then((response) => response.json())
      .then((rows: { name: string; text: string }[]) => setTexts(Object.fromEntries(rows.map((row) => [row.name, row.text]))))
      .catch(() => {
        // Without it the search still covers titles, tags and summaries.
      });
  };

  // "/" jumps to the search box, as on many sites.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const typing = /^(input|textarea|select)$/i.test((event.target as HTMLElement)?.tagName ?? '');
      if (event.key === '/' && !typing && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const terms = useMemo(() => query.toLowerCase().split(/\s+/).filter(Boolean), [query]);
  const results = useMemo(() => {
    if (terms.length === 0) return null;
    return posts
      .map((post) => {
        const summary = `${post.title} ${(post.tags ?? []).join(' ')} ${post.excerpt}`.toLowerCase();
        const body = texts?.[post.name] ?? '';
        const lowerBody = body.toLowerCase();
        if (!terms.every((term) => summary.includes(term) || lowerBody.includes(term))) return null;
        // Say where it matched only when the summary does not already show it.
        const inSummary = terms.every((term) => summary.includes(term));
        return { post, snippet: inSummary ? undefined : excerptAround(body, terms) ?? undefined };
      })
      .filter((hit): hit is NonNullable<typeof hit> => hit !== null);
  }, [posts, terms, texts]);

  return (
    <>
      <Seo title="praisethemoon — blog" description="notes from the moon" path="/blog" />

      <PageHeader title="Blog" subtitle="notes from the moon" />

      <div className="search">
        <label htmlFor="search">search</label>
        <input
          id="search"
          ref={input}
          type="search"
          value={query}
          placeholder="titles, tags and the posts themselves"
          autoComplete="off"
          spellCheck={false}
          onFocus={loadTexts}
          onChange={(event) => {
            loadTexts();
            setQuery(event.target.value);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              setQuery('');
              event.currentTarget.blur();
            }
          }}
        />
      </div>
      <p className="kw tags-line">
        {tags.map((tag, i) => (
          <React.Fragment key={tag.slug}>
            {i > 0 && ' · '}
            <Link href={`/blog/tag/${tag.slug}`} className="tag-link">
              {tag.label}
            </Link>{' '}
            {tag.count}
          </React.Fragment>
        ))}
      </p>

      {results ? (
        <section aria-live="polite">
          <h2 className="sec">
            {results.length} {results.length === 1 ? 'post' : 'posts'} found
          </h2>
          {results.length === 0 && <p className="hiatus">nothing matches “{query.trim()}”</p>}
          {results.map(({ post, snippet }) => (
            <PostEntry key={post.name} post={post} snippet={snippet} />
          ))}
        </section>
      ) : (
        byYear(posts).map((group) => (
          <section key={group.label}>
            <h2 className="sec">{group.label}</h2>
            {group.posts.length === 0 && <p className="hiatus">hiatus</p>}
            {group.posts.map((post) => (
              <PostEntry key={post.name} post={post} />
            ))}
          </section>
        ))
      )}
    </>
  );
};

export async function getStaticProps() {
  return { props: { posts: getAllPosts(), tags: getAllTags() } };
}

export default BlogIndex;
