import type React from 'react';
import tcTechpost1 from './tc-techpost-1';

// Components that belong to a single post live in a folder named after that
// post's file in /posts, and are listed here under the same name. A post can
// only use its own; anything shared between posts goes in src/components
// (the drawing kit for diagrams is src/components/diagrams/parts.tsx).
//
// To give a new post its own components: add src/components/posts/<post>/
// with an index.ts like the existing one, and add a line below.
const postComponents: Record<string, Record<string, React.ComponentType<any>>> = {
  'tc-techpost-1': tcTechpost1,
};

export default postComponents;
