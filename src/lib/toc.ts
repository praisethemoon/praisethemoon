// The headings of a post: each gets an id, so it can be linked to, and the
// larger ones are listed in the side column ("on this page").

export type TocItem = { id: string; label: string; depth: number };

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');

const textOf = (node: any): string =>
  node.type === 'text' ? String(node.value) : (node.children ?? []).map(textOf).join('');

/**
 * A rehype plugin: gives every h1 to h4 an id made from its words (a number is
 * added when two headings say the same) and writes h1 to h3 into `into`.
 */
export const rehypeHeadings = (into: TocItem[]) => () => (tree: any) => {
  const used = new Map<string, number>();
  const walk = (node: any) => {
    if (node.type === 'element' && /^h[1-4]$/.test(node.tagName)) {
      const label = textOf(node).replace(/\s+/g, ' ').trim();
      const base = slugify(label) || 'section';
      const seen = used.get(base) ?? 0;
      used.set(base, seen + 1);
      const id = seen ? `${base}-${seen + 1}` : base;
      node.properties = { ...(node.properties ?? {}), id };
      const depth = Number(node.tagName[1]);
      if (depth <= 3 && label) into.push({ id, label, depth });
    }
    for (const child of node.children ?? []) walk(child);
  };
  walk(tree);
};
