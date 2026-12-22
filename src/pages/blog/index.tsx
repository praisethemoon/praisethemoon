import React from 'react';
import Link from 'next/link';
import Head from 'next/head';
import PageHeader from '@/components/PageHeader';
import MoonIcon from '@/components/MoonIcon';
import MoonsAgo from '@/components/MoonsAgo';
import { getAllPosts, type BlogPost } from '@/lib/posts';

// Posts arrive newest first; group them under their year, like CV sections.
const byYear = (posts: BlogPost[]) => {
  const groups: { year: string; posts: BlogPost[] }[] = [];
  for (const post of posts) {
    const year = String(post.date).slice(0, 4);
    const last = groups[groups.length - 1];
    if (last && last.year === year) last.posts.push(post);
    else groups.push({ year, posts: [post] });
  }
  return groups;
};

const BlogIndex: React.FC<{ posts: BlogPost[] }> = ({ posts }) => {
  return (
    <>
      <Head>
        <title>praisethemoon — blog</title>
      </Head>

      <PageHeader title="Blog" subtitle="notes from the moon" />

      {byYear(posts).map((group) => (
        <section key={group.year}>
          <h2 className="sec">{group.year}</h2>
          {group.posts.map((post) => (
            <article key={post.name} className="entry">
              <div className="entry-head">
                <h3 className="entry-title with-moon">
                  <MoonIcon date={String(post.date)} phase={post.moon} />
                  <Link href={`/blog/${post.name}`} className="stretched">
                    {post.title}
                  </Link>
                </h3>
                <time className="dates" dateTime={post.date}>
                  {post.date}
                </time>
              </div>
              <p>{post.excerpt}</p>
              <p className="kw mt-1">
                {post.minutes} min read
                {post.tags && post.tags.length > 0 && ` · ${post.tags.join(', ')}`}
                {' · '}
                <MoonsAgo date={String(post.date)} initial={post.moonsAgo} />
              </p>
            </article>
          ))}
        </section>
      ))}
    </>
  );
};

export async function getStaticProps() {
  return { props: { posts: getAllPosts() } };
}

export default BlogIndex;
