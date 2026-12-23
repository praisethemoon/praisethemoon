// Files the site needs that Next's static export cannot make by itself.
// Runs before `yarn dev` and `yarn build` (see package.json) and writes into
// public/, from where they are served like any other file:
//
//   public/feed.xml       the blog as an RSS feed
//   public/sitemap.xml    every page's address, for search engines
//   public/search.json    every post as plain text, for the search box on /blog
//   public/og/<post>.png  the card shown when a post's link is shared,
//   public/og/site.png    and the one for every other page
//
// All of them are made from posts/*.mdx and are not kept in git. Drafts
// (published: false) are left out, unless this is run with --drafts, as
// `yarn dev` does, so that a draft can be previewed in full.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import matter from 'gray-matter';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { MoonPhase } from 'astronomy-engine';

const SITE_URL = 'https://praisethemoon.org';
const SITE_NAME = 'praisethemoon';
const TAGLINE = 'moon — a quiet hill, a louder sky.';
const FEED_TITLE = 'praisethemoon — blog';
const FEED_DESCRIPTION = 'notes from the moon';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const postsDir = path.join(root, 'posts');
const publicDir = path.join(root, 'public');
const withDrafts = process.argv.includes('--drafts');
const EXCERPT = '{/* excerpt */}';

// ---------------------------------------------------------------- the posts

const posts = fs
  .readdirSync(postsDir)
  .filter((file) => /\.mdx?$/.test(file))
  .map((file) => {
    const { data, content } = matter(fs.readFileSync(path.join(postsDir, file), 'utf8'));
    return {
      name: file.replace(/\.mdx?$/, ''),
      title: String(data.title ?? ''),
      date: String(data.date ?? '').slice(0, 10),
      tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
      draft: data.published === false,
      excerpt: content.includes(EXCERPT) ? content.split(EXCERPT)[0].trim() : '',
      content,
    };
  })
  .filter((post) => withDrafts || !post.draft)
  .sort((a, b) => b.date.localeCompare(a.date) || a.name.localeCompare(b.name));

/** A post's source as plain words: no MDX, no markup. Code is kept, since people search for it. */
function plainText(source) {
  return source
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, ' ') // MDX comments
    .replace(/^```.*$/gm, ' ') // code fences, not what is in them
    .replace(/<[^>\n]+>/g, ' ') // tags and components
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1') // links and images: keep the words
    .replace(/[#*_`>|$\\]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// ------------------------------------------------------------------ the feed

const xml = (text) =>
  String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rfc822 = (day) => new Date(`${day}T12:00:00Z`).toUTCString();

function feed() {
  const listed = posts.filter((post) => !post.draft);
  const items = listed
    .map((post) => {
      const url = `${SITE_URL}/blog/${post.name}/`;
      return [
        '    <item>',
        `      <title>${xml(post.title)}</title>`,
        `      <link>${url}</link>`,
        `      <guid isPermaLink="true">${url}</guid>`,
        `      <pubDate>${rfc822(post.date)}</pubDate>`,
        `      <description>${xml(plainText(post.excerpt))}</description>`,
        ...post.tags.map((tag) => `      <category>${xml(tag)}</category>`),
        '    </item>',
      ].join('\n');
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(FEED_TITLE)}</title>
    <link>${SITE_URL}/blog/</link>
    <description>${xml(FEED_DESCRIPTION)}</description>
    <language>en</language>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
${listed.length ? `    <lastBuildDate>${rfc822(listed[0].date)}</lastBuildDate>\n` : ''}${items}
  </channel>
</rss>
`;
}

// --------------------------------------------------------------- the sitemap

/** As tagSlug in src/lib/tags.ts. */
const tagSlug = (tag) =>
  tag
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

// The pages that are not posts. Keep in step with src/pages.
const PAGES = ['/', '/blog/', '/projects/', '/about/', '/moon/', '/research/', '/impressum/'];

function sitemap() {
  const listed = posts.filter((post) => !post.draft);
  const tags = [...new Set(listed.flatMap((post) => post.tags.map(tagSlug)).filter(Boolean))].sort();
  const entries = [
    ...PAGES.map((page) => ({ loc: page })),
    ...listed.map((post) => ({ loc: `/blog/${post.name}/`, lastmod: post.date })),
    ...tags.map((tag) => ({ loc: `/blog/tag/${tag}/` })),
  ];
  const urls = entries
    .map(({ loc, lastmod }) => `  <url><loc>${SITE_URL}${loc}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

// ---------------------------------------------------------- the search index

function searchIndex() {
  return posts.map((post) => ({ name: post.name, text: plainText(post.content) }));
}

// ------------------------------------------------------------------ the cards

const COLORS = { bg: '#0f0f0f', ink: '#ebe7da', muted: '#9a9892', rule: '#302f2d', moon: '#eae3c2', dark: '#2a2926' };
const require = createRequire(import.meta.url);
const fontFile = (weight, style) =>
  fs.readFileSync(require.resolve(`@fontsource/maple-mono/files/maple-mono-latin-${weight}-${style}.woff`));
const FONTS = [
  { name: 'Maple Mono', data: fontFile(400, 'normal'), weight: 400, style: 'normal' },
  { name: 'Maple Mono', data: fontFile(400, 'italic'), weight: 400, style: 'italic' },
  { name: 'Maple Mono', data: fontFile(500, 'normal'), weight: 500, style: 'normal' },
  { name: 'Maple Mono', data: fontFile(700, 'normal'), weight: 700, style: 'normal' },
];

/** The moon's phase at noon UTC on a day: 0 new, 0.5 full. Same as moonOnDay in src/lib/astro.ts. */
const phaseOn = (day) => (MoonPhase(new Date(`${day}T12:00:00Z`)) / 360) % 1;

/** The site's moon at a phase, as an image. The dark part is drawn as in src/lib/moon.ts (shadowPath). */
function moonImage(phase) {
  const R = 48;
  const waxing = phase <= 0.5;
  const k = Math.cos(2 * Math.PI * (waxing ? phase : 1 - phase)); // 1 new, 0 half, -1 full
  const rx = (Math.abs(k) * R).toFixed(2);
  const shadow = `M0 ${-R}A${R} ${R} 0 0 0 0 ${R}A${rx} ${R} 0 0 ${k > 0 ? 0 : 1} 0 ${-R}Z`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-50 -50 100 100">
<circle r="${R}" fill="${COLORS.moon}"/>
<path d="${shadow}" fill="${COLORS.dark}"${waxing ? '' : ' transform="scale(-1 1)"'}/>
<circle r="${R}" fill="none" stroke="#ffffff" stroke-width="1.5"/>
</svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

const el = (type, style, children) => ({ type, props: { style, children } });

function card({ title, footer, phase }) {
  const size = title.length > 60 ? 50 : title.length > 34 ? 58 : 72;
  return el(
    'div',
    {
      // The padding is added to these, so together they fill the 1200 x 630 card.
      width: 1200 - 2 * 72,
      height: 630 - 2 * 64,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '64px 72px',
      background: COLORS.bg,
      color: COLORS.ink,
      fontFamily: 'Maple Mono',
    },
    [
      el(
        'div',
        {
          display: 'flex',
          fontSize: 24,
          fontWeight: 500,
          letterSpacing: '0.22em',
          paddingBottom: 14,
          borderBottom: `1px solid ${COLORS.ink}`,
        },
        SITE_NAME.toUpperCase(),
      ),
      el('div', { display: 'flex', fontSize: size, fontWeight: 700, lineHeight: 1.18 }, title),
      el('div', { display: 'flex', alignItems: 'center' }, [
        { type: 'img', props: { src: moonImage(phase), width: 84, height: 84 } },
        el('div', { display: 'flex', marginLeft: 28, fontSize: 28, fontStyle: 'italic', color: COLORS.muted }, footer),
      ]),
    ],
  );
}

async function png(tree) {
  const svg = await satori(tree, { width: 1200, height: 630, fonts: FONTS });
  return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
}

// ---------------------------------------------------------------------- write

const ogDir = path.join(publicDir, 'og');
fs.rmSync(ogDir, { recursive: true, force: true });
fs.mkdirSync(ogDir, { recursive: true });

fs.writeFileSync(path.join(publicDir, 'feed.xml'), feed());
fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemap());
fs.writeFileSync(path.join(publicDir, 'search.json'), JSON.stringify(searchIndex()));
fs.writeFileSync(path.join(ogDir, 'site.png'), await png(card({ title: SITE_NAME, footer: TAGLINE, phase: 0.5 })));
for (const post of posts) {
  const footer = [post.date, ...post.tags.slice(0, 3)].join(' · ');
  fs.writeFileSync(path.join(ogDir, `${post.name}.png`), await png(card({ title: post.title, footer, phase: phaseOn(post.date) })));
}

console.log(`generate: feed.xml and sitemap.xml (${posts.filter((p) => !p.draft).length} posts), search.json, ${posts.length + 1} cards`);
