import React, { useEffect, useState } from 'react';
import { moonsSince } from '@/lib/moon';

type MoonsAgoProps = {
  /** YYYY-MM-DD */
  date: string;
  /** The count when the site was built, shown until the visitor's clock has been read. */
  initial: number;
};

// How long ago a day was, counted in lunar months: "26 moons ago".
const MoonsAgo: React.FC<MoonsAgoProps> = ({ date, initial }) => {
  const [moons, setMoons] = useState(initial);
  useEffect(() => {
    setMoons(moonsSince(date, Date.now()));
  }, [date]);

  if (moons < 1) return <>this moon</>;
  return (
    <>
      {moons} {moons === 1 ? 'moon' : 'moons'} ago
    </>
  );
};

export default MoonsAgo;
