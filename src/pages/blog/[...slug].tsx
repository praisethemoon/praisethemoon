import { GetStaticPaths, GetStaticProps } from 'next';
import { serialize } from 'next-mdx-remote/serialize';
import { MDXRemote } from 'next-mdx-remote';
import fs from 'fs';
import path from 'path';
import MDXComponents from '@/components/MDXComponents';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import matter from 'gray-matter';
import postComponents from '@/components/posts';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import Seo from '@/components/Seo';
import { TagLinks } from '@/components/PostEntry';
import { rehypeHeadings, type TocItem } from '@/lib/toc';
import PageHeader from '@/components/PageHeader';
import MoonIcon from '@/components/MoonIcon';
import { getAllPosts, readingMinutes } from '@/lib/posts';
import { moonOnDay } from '@/lib/astro';
import { useTheme, type Theme } from '@/lib/theme';


// Define the path to your posts directory
const postsDirectory = path.join(process.cwd(), 'posts');
const excerptSeparator = '{/* excerpt */}';

const UTTERANCES_ORIGIN = 'https://utteranc.es';
const utterancesTheme = (theme: Theme) => (theme === 'light' ? 'github-light' : 'photon-dark');

const UtterancesComments = ({ slug }: { slug: string }) => {
    const ref = useRef<HTMLDivElement>(null);
    const theme = useTheme();
    const themeRef = useRef(theme);
    themeRef.current = theme;

    // Load the widget once per post, in whichever theme is active when it loads.
    useEffect(() => {
      const container = ref.current;
      const timer = setTimeout(() => {
        const script = document.createElement('script');
        const config = {
          src: `${UTTERANCES_ORIGIN}/client.js`,
          repo: 'praisethemoon/praisethemoon-discussion',
          // The thread a post's comments belong to. Spelled out, so that it does not depend
          // on how the address is written (it is what 'pathname' gave before: blog/<post>).
          'issue-term': `blog/${slug}`,
          theme: utterancesTheme(themeRef.current),
          crossOrigin: 'anonymous',
          defer: true,
        };
        Object.entries(config).forEach(([key, value]) => {
          script.setAttribute(key, value as string);
        });
        container?.append(script);
      }, 300);

      return () => {
        clearTimeout(timer);
        container?.replaceChildren();
      };
      // Loaded again when the reader moves on to another post.
    }, [slug]);

    // Follow the site theme when it is switched afterwards.
    useEffect(() => {
      const frame = ref.current?.querySelector<HTMLIFrameElement>('iframe.utterances-frame');
      frame?.contentWindow?.postMessage(
        { type: 'set-theme', theme: utterancesTheme(theme) },
        UTTERANCES_ORIGIN,
      );
    }, [theme]);

    return <div ref={ref} />;
  };

  type Neighbour = { name: string; title: string } | null;

/** The posts published just before and just after this one. */
function neighbours(slug: string): { older: Neighbour; newer: Neighbour } {
    const posts = getAllPosts(); // newest first
    const at = posts.findIndex((post) => post.name === slug);
    const pick = (i: number): Neighbour =>
        at >= 0 && posts[i] ? { name: posts[i].name, title: posts[i].title } : null;
    return { newer: pick(at - 1), older: pick(at + 1) };
}

export const getStaticProps: GetStaticProps = async (context) => {
    // @ts-ignore
    const slug = context.params?.slug[0];
    const mdxPath = path.join(postsDirectory, `${slug}.mdx`);
    const fileContents = fs.readFileSync(mdxPath, 'utf8');

    // Parse the file content to get metadata and content
    const { data: meta, content } = matter(fileContents);

    // Use MDXRemote to serialize the MDX content, including excerpt extraction if needed
    const toc: TocItem[] = [];
    const mdxSource = await serialize(content, {
        // Configuration for MDX serialization
        mdxOptions: {
            // GitHub Flavored Markdown, and LaTeX between $…$ (in a line) or $$…$$ (on its own lines).
            remarkPlugins: [remarkGfm, remarkMath],
            // Formulas are turned into HTML here, at build time: no script runs in the browser.
            // Headings get their ids first, while a formula in one is still plain text.
            rehypePlugins: [rehypeHeadings(toc), rehypeKatex as any],
            // Add other configurations or plugins if needed
        },
    });

    // Assuming you adjust the structure to include author directly in post metadata
    // If not, you'll need a separate approach to link authors to posts

    return {
        props: {
            source: mdxSource,
            meta, // Pass the post metadata directly
            slug,
            toc,
            ...neighbours(String(slug)),
            excerpt: content.includes(excerptSeparator) ? content.split(excerptSeparator)[0].trim() : '',
            minutes: readingMinutes(content),
            moon: moonOnDay(String(meta.date)).phase,
        },
    };
};


export const getStaticPaths: GetStaticPaths = async () => {
    const filenames = fs.readdirSync(postsDirectory);
    const paths = filenames.filter(filename => /\.mdx?$/.test(filename)).map(filename => ({
        params: { slug: [filename.replace(/\.mdx?$/, '')] },
    }));

    return { paths, fallback: false };
};

const PostPage = ({ source, meta, slug, excerpt, minutes, moon, older, newer }: any) => {
    return (
        <>
            <Seo
                title={meta.title}
                description={excerpt}
                path={`/blog/${slug}`}
                image={`/og/${slug}.png`}
                article={{ date: String(meta.date), tags: meta.tags }}
            />

            <PageHeader
                title={meta.title}
                subtitle={`${meta.date} · ${minutes} min read`}
                icon={<MoonIcon date={String(meta.date)} phase={moon} craters />}
                before={
                    <nav className="crumbs" aria-label="Breadcrumb">
                        <Link href="/blog">blog</Link>
                        <span aria-hidden="true">/</span>
                        <span>{meta.title}</span>
                    </nav>
                }
            >
                {meta.tags && meta.tags.length > 0 && (
                    <p className="kw mt-2">
                        <TagLinks tags={meta.tags} />
                    </p>
                )}
            </PageHeader>

            <article className="prose mt-10">
                <MDXRemote {...source} components={{ ...MDXComponents, ...(postComponents[slug] ?? {}) }} />
            </article>

            {(older || newer) && (
                <nav className="post-nav" aria-label="More posts">
                    {older ? (
                        <Link href={`/blog/${older.name}`} rel="prev">
                            <span className="kw">← older</span>
                            <span className="post-nav-title">{older.title}</span>
                        </Link>
                    ) : (
                        <span />
                    )}
                    {newer && (
                        <Link href={`/blog/${newer.name}`} rel="next" className="post-nav-newer">
                            <span className="kw">newer →</span>
                            <span className="post-nav-title">{newer.title}</span>
                        </Link>
                    )}
                </nav>
            )}

            <section className="mt-16 pt-8 border-t border-rule">
                <UtterancesComments slug={slug} />
            </section>

            <p className="note mt-10">
                Articles written in this blog are my own opinions and do not reflect the views of my employer.
                Content is original unless stated otherwise, and licensed CC BY 4.0. Some passages may be
                AI-polished for clarity.
            </p>
        </>
    );
};

export default PostPage;
