import React from 'react';
import { GLYPHS } from './Moon';
import type { SkyBody } from '@/lib/astro';

// One of the old symbols from the moon chart's sky ring, at the size of the text around it.
const SkyGlyph: React.FC<{ name: SkyBody['name'] }> = ({ name }) => (
  <svg className="glyph" viewBox="-5.5 -5.5 11 11" aria-hidden="true" focusable="false">
    <path className="chart-glyph" d={GLYPHS[name]} />
    {name === 'Sun' && <circle className="chart-on" r={1} />}
  </svg>
);

export default SkyGlyph;
