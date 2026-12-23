import React from 'react';
import Head from 'next/head';
import { SITE_NAME, SITE_URL } from '@/lib/site';

type SeoProps = {
  /** The browser tab's title, and the title of the link preview. */
  title: string;
  description?: string;
  /** The page's own address on the site, e.g. /blog/my-post. */
  path: string;
  /** The preview card, under /public. Posts have their own; every other page shares one. */
  image?: string;
  /** Set for a blog post. */
  article?: { date: string; tags?: string[] };
};

const clip = (text: string, max = 200) => {
  const flat = text.replace(/\s+/g, ' ').trim();
  return flat.length <= max ? flat : `${flat.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
};

// What a page says about itself to browsers, search engines and to the sites
// that draw a preview when its link is shared. The card images are made by
// scripts/generate.mjs.
const Seo: React.FC<SeoProps> = ({ title, description, path, image = '/og/site.png', article }) => {
  // Pages are served as folders, so their addresses end in a slash.
  const url = `${SITE_URL}${path.endsWith('/') ? path : `${path}/`}`;
  const summary = description ? clip(description) : undefined;
  return (
    <Head>
      <title>{title}</title>
      {summary && <meta name="description" content={summary} />}
      <link rel="canonical" href={url} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:type" content={article ? 'article' : 'website'} />
      <meta property="og:title" content={title} />
      {summary && <meta property="og:description" content={summary} />}
      <meta property="og:url" content={url} />
      <meta property="og:image" content={`${SITE_URL}${image}`} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta name="twitter:card" content="summary_large_image" />
      {article && <meta property="article:published_time" content={article.date} />}
      {article?.tags?.map((tag) => <meta key={tag} property="article:tag" content={tag} />)}
    </Head>
  );
};

export default Seo;
