import type React from 'react';
import bloomFilters from './bloom-filters';
import convPt1 from './conv-pt1';
import convPt2 from './conv-pt2';
import convPt3 from './conv-pt3';
import ndarrays from './ndarrays';
import tcTechpost1 from './tc-techpost-1';

// Components that belong to a single post live in a folder named after that
// post's file in /posts, and are listed here under the same name. A post can
// only use its own; anything shared between posts goes in src/components
// (the drawing kit for diagrams is src/components/diagrams/parts.tsx).
//
// To give a new post its own components: add src/components/posts/<post>/
// with an index.ts like the existing one, and add a line below.
const postComponents: Record<string, Record<string, React.ComponentType<any>>> = {
  'bloom-filters': bloomFilters,
  'conv-pt1': convPt1,
  'conv-pt2': convPt2,
  'conv-pt3': convPt3,
  ndarrays,
  'tc-techpost-1': tcTechpost1,
};

export default postComponents;
