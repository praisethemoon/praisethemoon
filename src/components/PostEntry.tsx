import React from 'react';
import Link from 'next/link';
import MoonIcon from './MoonIcon';
import MoonsAgo from './MoonsAgo';
import type { BlogPost } from '@/lib/posts';
import { tagSlug } from '@/lib/tags';

/** A post's tags, each a link to the page that lists the posts with it. */
export const TagLinks: React.FC<{ tags: string[] }> = ({ tags }) => (
  <>
    {tags.map((tag, i) => (
      <React.Fragment key={tag}>
        {i > 0 && ', '}
        <Link href={`/blog/tag/${tagSlug(tag)}`} className="tag-link">
          {tag}
        </Link>
      </React.Fragment>
    ))}
  </>
);

type PostEntryProps = {
  post: BlogPost;
  /** Shown in place of the excerpt, e.g. where a search matched. */
  snippet?: React.ReactNode;
};

// One post in a list: the blog page, a tag's page, search results.
const PostEntry: React.FC<PostEntryProps> = ({ post, snippet }) => (
  <article className="entry">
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
    <p>{snippet ?? post.excerpt}</p>
    <p className="kw mt-1">
      {post.minutes} min read
      {post.tags && post.tags.length > 0 && (
        <>
          {' · '}
          <TagLinks tags={post.tags} />
        </>
      )}
      {' · '}
      <MoonsAgo date={String(post.date)} initial={post.moonsAgo} />
    </p>
  </article>
);

export default PostEntry;
