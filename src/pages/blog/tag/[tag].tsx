import React from 'react';
import Link from 'next/link';
import type { GetStaticPaths, GetStaticProps } from 'next';
import PageHeader from '@/components/PageHeader';
import PostEntry from '@/components/PostEntry';
import Seo from '@/components/Seo';
import { getAllTags, getPostsByTag, type BlogPost } from '@/lib/posts';
import type { Tag } from '@/lib/tags';

type TagPageProps = { tag: Tag; posts: BlogPost[] };

// The posts that carry one tag, newest first.
const TagPage: React.FC<TagPageProps> = ({ tag, posts }) => {
  const count = `${posts.length} ${posts.length === 1 ? 'post' : 'posts'}`;
  return (
    <>
      <Seo title={`praisethemoon — ${tag.label}`} description={`${count} tagged ${tag.label}`} path={`/blog/tag/${tag.slug}`} />

      <PageHeader
        title={tag.label}
        subtitle={`${count} with this tag`}
        before={
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/blog">blog</Link>
            <span aria-hidden="true">/</span>
            <span>tag</span>
          </nav>
        }
      />

      <section className="mt-8">
        {posts.map((post) => (
          <PostEntry key={post.name} post={post} />
        ))}
      </section>
    </>
  );
};

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: getAllTags().map((tag) => ({ params: { tag: tag.slug } })),
  fallback: false,
});

export const getStaticProps: GetStaticProps<TagPageProps> = async ({ params }) => {
  const slug = String(params?.tag);
  const tag = getAllTags().find((t) => t.slug === slug);
  if (!tag) return { notFound: true };
  return { props: { tag, posts: getPostsByTag(slug) } };
};

export default TagPage;
