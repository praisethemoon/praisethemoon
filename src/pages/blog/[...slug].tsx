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
import Head from 'next/head'
import PageHeader from '@/components/PageHeader';
import MoonIcon from '@/components/MoonIcon';
import { readingMinutes } from '@/lib/posts';
import { moonOnDay } from '@/lib/astro';
import { useTheme, type Theme } from '@/lib/theme';


// Define the path to your posts directory
const postsDirectory = path.join(process.cwd(), 'posts');

const UTTERANCES_ORIGIN = 'https://utteranc.es';
const utterancesTheme = (theme: Theme) => (theme === 'light' ? 'github-light' : 'photon-dark');

const UtterancesComments = () => {
    const ref = useRef<HTMLDivElement>(null);
    const theme = useTheme();
    const themeRef = useRef(theme);
    themeRef.current = theme;

    // Load the widget once, in whichever theme is active when it loads.
    useEffect(() => {
      const container = ref.current;
      const timer = setTimeout(() => {
        const script = document.createElement('script');
        const config = {
          src: `${UTTERANCES_ORIGIN}/client.js`,
          repo: 'praisethemoon/praisethemoon-discussion',
          'issue-term': 'pathname',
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
    }, []);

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

  export const getStaticProps: GetStaticProps = async (context) => {
    // @ts-ignore
    const slug = context.params?.slug[0];
    const mdxPath = path.join(postsDirectory, `${slug}.mdx`);
    const fileContents = fs.readFileSync(mdxPath, 'utf8');

    // Parse the file content to get metadata and content
    const { data: meta, content } = matter(fileContents);

    // Use MDXRemote to serialize the MDX content, including excerpt extraction if needed
    const mdxSource = await serialize(content, {
        // Configuration for MDX serialization
        mdxOptions: {
            // GitHub Flavored Markdown, and LaTeX between $…$ (in a line) or $$…$$ (on its own lines).
            remarkPlugins: [remarkGfm, remarkMath],
            // Formulas are turned into HTML here, at build time: no script runs in the browser.
            rehypePlugins: [rehypeKatex as any],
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

const PostPage = ({ source, meta, slug, minutes, moon }: any) => {
    return (
        <>
            <Head>
                <title>{meta.title}</title>
            </Head>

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
                    <p className="kw mt-2">{meta.tags.join(', ')}</p>
                )}
            </PageHeader>

            <article className="prose mt-10">
                <MDXRemote {...source} components={{ ...MDXComponents, ...(postComponents[slug] ?? {}) }} />
            </article>

            <section className="mt-16 pt-8 border-t border-rule">
                <UtterancesComments />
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
