// Tags, as they appear in addresses. Safe to use in the browser.

/** "Type-C" and "type-c" are one tag; "deep learning" becomes deep-learning. */
export const tagSlug = (tag: string) =>
  tag
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export type Tag = { slug: string; label: string; count: number };
