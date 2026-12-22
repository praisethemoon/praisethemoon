// Build-time only (used from getStaticProps): the channel's latest uploads.
import snapshot from '@/data/videos.json';

export type Video = {
  id: string;
  title: string;
  /** YYYY-MM-DD */
  published: string;
};

export const CHANNEL_URL = 'https://www.youtube.com/@moon-writes-code';
const FEED_URL = 'https://www.youtube.com/feeds/videos.xml?channel_id=UCxLmds9_xk-ymSkK-oQva3w';
const ATTEMPTS = 5;

export const videoUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;

const decode = (s: string) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, '&');

const parseFeed = (xml: string): Video[] =>
  Array.from(xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)).flatMap(([, entry]) => {
    const id = entry.match(/<yt:videoId>([^<]+)/)?.[1];
    const title = entry.match(/<title>([^<]*)/)?.[1];
    const published = entry.match(/<published>([^<]+)/)?.[1];
    return id && title && published
      ? [{ id, title: decode(title), published: published.slice(0, 10) }]
      : [];
  });

/**
 * Reads the channel's public feed when the site is built, so a deploy picks up
 * new videos by itself. If the feed can't be reached, the build still succeeds
 * with the list saved in src/data/videos.json.
 */
export async function getLatestVideos(limit: number): Promise<Video[]> {
  let videos: Video[] = [];
  let reason = '';
  // The feed endpoint answers 503 fairly often, so try a few times.
  for (let attempt = 0; attempt < ATTEMPTS && videos.length === 0; attempt++) {
    if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
    try {
      const res = await fetch(FEED_URL, { signal: AbortSignal.timeout(8000) });
      if (res.ok) videos = parseFeed(await res.text());
      else reason = `HTTP ${res.status}`;
    } catch (error) {
      reason = error instanceof Error ? error.message : String(error);
    }
  }
  if (videos.length === 0) {
    console.warn(`videos: feed unavailable (${reason}), using src/data/videos.json`);
    videos = snapshot;
  }
  return [...videos].sort((a, b) => b.published.localeCompare(a.published)).slice(0, limit);
}
