import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { contact, elsewhere, pages } from '@/lib/site';
import { getAllPosts } from '@/lib/posts';
import { CHANNEL_URL, getLatestVideos, videoUrl, type Video } from '@/lib/videos';

const LATEST = 3;

type LatestPost = {
  name: string;
  title: string;
  date: string;
};

type LandingProps = {
  posts: LatestPost[];
  videos: Video[];
};

const Landing: React.FC<LandingProps> = ({ posts, videos }) => {
  return (
    <>
      <Head>
        <title>praisethemoon</title>
        <meta name="description" content="moon — a quiet hill, a louder sky." />
      </Head>

      <header>
        <h1 className="title title--cover">praisethemoon</h1>
        <p className="role">— call me moon —</p>
      </header>

      <p className="mt-6 max-w-xl">
        I am busy creating things, so feel free to look around.
      </p>

      <nav className="linkgrid mt-8" aria-label="Site">
        {pages.map((p) => (
          <Link key={p.href} href={p.href}>
            {p.icon}
            {p.label}
          </Link>
        ))}
        <a href={contact.href}>
          {contact.icon}
          {contact.label}
        </a>
        {elsewhere.map((l) => (
          <a key={l.href} href={l.href} target="_blank" rel="noreferrer" aria-label={l.label}>
            {l.icon}
            {l.handle}
          </a>
        ))}
      </nav>

      {posts.length > 0 && (
        <section className="mt-12">
          <h2 className="sec">Latest posts</h2>
          {posts.map((post) => (
            <article key={post.name} className="entry entry--row">
              <div className="entry-head">
                <h3 className="entry-title">
                  <Link href={`/blog/${post.name}`} className="stretched">
                    {post.title}
                  </Link>
                </h3>
                <time className="dates" dateTime={post.date}>
                  {post.date}
                </time>
              </div>
            </article>
          ))}
          <p className="mt-4">
            <Link href="/blog" className="lk">
              All posts
            </Link>
          </p>
        </section>
      )}

      {videos.length > 0 && (
        <section>
          <h2 className="sec">Latest videos</h2>
          {videos.map((video) => (
            <article key={video.id} className="entry entry--row">
              <div className="entry-head">
                <h3 className="entry-title">
                  <a href={videoUrl(video.id)} target="_blank" rel="noreferrer" className="stretched">
                    {video.title}
                  </a>
                </h3>
                <time className="dates" dateTime={video.published}>
                  {video.published}
                </time>
              </div>
            </article>
          ))}
          <p className="mt-4">
            <a href={CHANNEL_URL} target="_blank" rel="noreferrer" className="lk ext">
              All videos
            </a>
          </p>
        </section>
      )}
    </>
  );
};

export async function getStaticProps(): Promise<{ props: LandingProps }> {
  const posts = getAllPosts()
    .slice(0, LATEST)
    .map(({ name, title, date }) => ({ name, title, date }));
  const videos = await getLatestVideos(LATEST);

  return { props: { posts, videos } };
}

export default Landing;
