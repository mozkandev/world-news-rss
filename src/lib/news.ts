import Parser from 'rss-parser';

export type NewsItem = {
  id: string;
  title: string;
  excerpt: string;
  link: string;
  source: string;
  publishedAt: string;
  image?: string;
};

type SourceFeed = {
  source: string;
  url: string;
};

const FEEDS: SourceFeed[] = [
  { source: 'BBC World', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
  { source: 'Reuters World', url: 'https://www.reutersagency.com/feed/?best-topics=world-news&post_type=best' },
  { source: 'Al Jazeera', url: 'https://www.aljazeera.com/xml/rss/all.xml' },
  { source: 'The Guardian', url: 'https://www.theguardian.com/world/rss' },
  { source: 'France 24', url: 'https://www.france24.com/en/rss' },
  { source: 'DW Top Stories', url: 'https://rss.dw.com/rdf/rss-en-top' }
];

const parser = new Parser({
  headers: {
    'User-Agent': 'Mozilla/5.0 (compatible; WorldNewsRSS/1.0; +https://vercel.com)'
  },
  customFields: {
    item: [
      ['media:content', 'mediaContent'],
      ['media:thumbnail', 'mediaThumbnail'],
      ['content:encoded', 'contentEncoded']
    ]
  }
});

function cleanText(input: string) {
  return input
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractImage(item: any) {
  const mediaContent = item?.mediaContent;
  const mediaThumbnail = item?.mediaThumbnail;
  const enclosure = item?.enclosure;

  const mediaArray = Array.isArray(mediaContent) ? mediaContent : mediaContent ? [mediaContent] : [];
  for (const media of mediaArray) {
    const candidate = media?.url || media?.$?.url || media?.['$']?.url;
    if (candidate) return candidate;
  }

  if (mediaThumbnail?.url) return mediaThumbnail.url;
  if (enclosure?.url && /\.(jpg|jpeg|png|webp|gif)(\?|$)/i.test(enclosure.url)) return enclosure.url;
  return undefined;
}

function toDate(input?: string) {
  const date = input ? new Date(input) : new Date();
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

export async function getNews(): Promise<NewsItem[]> {
  const results = await Promise.allSettled(
    FEEDS.map(async (feed) => {
      const parsed = await parser.parseURL(feed.url);
      return (parsed.items || []).slice(0, 10).map((item) => ({
        id: `${feed.source}:${item.guid || item.link || item.title}`,
        title: cleanText(item.title || 'Untitled story'),
        excerpt: cleanText(item.contentSnippet || item.content || item.contentEncoded || ''),
        link: item.link || feed.url,
        source: feed.source,
        publishedAt: toDate(item.isoDate || item.pubDate).toISOString(),
        image: extractImage(item)
      }));
    })
  );

  const items = results.flatMap((result) => (result.status === 'fulfilled' ? result.value : []));
  const deduped = new Map<string, NewsItem>();

  for (const item of items) {
    const key = `${item.title.toLowerCase()}|${item.link}`;
    if (!deduped.has(key)) deduped.set(key, item);
  }

  return [...deduped.values()].sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt));
}

export function groupBySource(items: NewsItem[]) {
  return items.reduce<Record<string, NewsItem[]>>((acc, item) => {
    acc[item.source] ??= [];
    acc[item.source].push(item);
    return acc;
  }, {});
}
