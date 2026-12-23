import React from 'react';
import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import Seo from '@/components/Seo';
import { getAllTags } from '@/lib/posts';
import type { Tag } from '@/lib/tags';

// Every tag, the most used first.
const TagIndex: React.FC<{ tags: Tag[] }> = ({ tags }) => (
  <>
    <Seo title="praisethemoon — tags" description="every tag on the blog" path="/blog/tag" />

    <PageHeader
      title="Tags"
      subtitle="every tag on the blog"
      before={
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/blog">blog</Link>
          <span aria-hidden="true">/</span>
          <span>tags</span>
        </nav>
      }
    />

    <ul className="mt-8">
      {tags.map((tag) => (
        <li key={tag.slug} className="entry--row entry">
          <div className="entry-head">
            <Link href={`/blog/tag/${tag.slug}`} className="entry-title stretched">
              {tag.label}
            </Link>
            <span className="dates">
              {tag.count} {tag.count === 1 ? 'post' : 'posts'}
            </span>
          </div>
        </li>
      ))}
    </ul>
  </>
);

export async function getStaticProps() {
  return { props: { tags: getAllTags() } };
}

export default TagIndex;
