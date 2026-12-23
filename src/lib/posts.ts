// Build-time only (used from getStaticProps): the list of blog posts.
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { moonOnDay } from './astro';
import { moonsSince } from './moon';
import { tagSlug, type Tag } from './tags';

export type BlogPost = {
  name: string;
  title: string;
  date: string;
  published: boolean;
  tags: string[];
  excerpt: string;
  /** Estimated reading time, in whole minutes. */
  minutes: number;
  /** The moon's phase on the post's date: 0 new, 0.5 full. */
  moon: number;
  /** Lunar months since the post's date, counted when the site was built. */
  moonsAgo: number;
};

const WORDS_PER_MINUTE = 220;
const SECONDS_PER_FIGURE = 12;

/**
 * Estimated reading time of a post's source: its words at a steady pace, code
 * included, plus a few seconds for every image and diagram.
 */
export function readingMinutes(content: string): number {
  const figures = (content.match(/<[A-Z]\w*[^>]*\/>|<img\b|!\[/g) || []).length;
  const words = content
    .replace(/\{\/\*.*?\*\/\}/g, ' ') // MDX comments
    .replace(/<[^>]+>/g, ' ') // tags
    .split(/\s+/)
    .filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE + (figures * SECONDS_PER_FIGURE) / 60));
}

const postsDirectory = path.join(process.cwd(), 'posts');
const excerptSeparator = '{/* excerpt */}';

/**
 * All posts, newest first. Posts marked `published: false` are drafts: they are
 * listed while developing, and left out of the lists in a production build.
 */
export function getAllPosts(): BlogPost[] {
  const posts = fs
    .readdirSync(postsDirectory)
    .filter((filename) => /\.mdx?$/.test(filename))
    .map((filename) => {
      const fileContents = fs.readFileSync(path.join(postsDirectory, filename), 'utf8');
      const { data, content } = matter(fileContents);

      return {
        name: filename.replace(/\.mdx?$/, ''),
        ...data,
        excerpt: content.includes(excerptSeparator) ? content.split(excerptSeparator)[0] : '',
        minutes: readingMinutes(content),
        moon: moonOnDay(String(data.date)).phase,
        moonsAgo: moonsSince(String(data.date), Date.now()),
      } as BlogPost;
    })
    .filter((post) => process.env.NODE_ENV !== 'production' || post.published !== false);

  posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return posts;
}

/** Every tag in use, the most used first. The label is the spelling of its newest post. */
export function getAllTags(): Tag[] {
  const tags = new Map<string, Tag>();
  for (const post of getAllPosts()) {
    for (const label of post.tags ?? []) {
      const slug = tagSlug(label);
      if (!slug) continue;
      const tag = tags.get(slug);
      if (tag) tag.count += 1;
      else tags.set(slug, { slug, label, count: 1 });
    }
  }
  return Array.from(tags.values()).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

export function getPostsByTag(slug: string): BlogPost[] {
  return getAllPosts().filter((post) => (post.tags ?? []).some((tag) => tagSlug(tag) === slug));
}
