"use client";

import NewsCarousel from '@/components/NewsCarousel';
import type { NewsItem } from '@/lib/news';
import { useEffect, useMemo, useState } from 'react';

function formatTime(iso: string) {
  return new Intl.DateTimeFormat('tr-TR', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(iso));
}

function buildSourceCounts(items: NewsItem[]) {
  return items.reduce<Record<string, number>>((acc, item) => {
    acc[item.source] = (acc[item.source] ?? 0) + 1;
    return acc;
  }, {});
}

export default function Home() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;

    async function load() {
      try {
        const res = await fetch('/api/news', { cache: 'no-store' });
        const data = await res.json();
        if (alive) setNews(Array.isArray(data.items) ? data.items : []);
      } finally {
        if (alive) setLoading(false);
      }
    }

    load();
    return () => {
      alive = false;
    };
  }, []);

  const featured = useMemo(() => news.slice(0, 24), [news]);
  const sourceCounts = useMemo(() => buildSourceCounts(news.slice(0, 30)), [news]);

  return (
    <main className="pageShell">
      <header className="topbar">
        <div>
          <p className="eyebrow">RSS World News</p>
          <h1>Dünya haberleri, sade ve hızlı</h1>
        </div>
        <div className="topbarPill">{loading ? 'Yükleniyor' : `${news.length} haber`}</div>
      </header>

      <NewsCarousel items={featured} />

      <section className="sectionBlock">
        <div className="sectionHead">
          <div>
            <p className="eyebrow">Canlı akış</p>
            <h2>Son haberler</h2>
          </div>
          <p className="sectionNote">Kaynaklar: BBC, Reuters, Al Jazeera, Guardian, France 24, DW</p>
        </div>

        {loading ? (
          <div className="newsGrid skeletonGrid">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="newsCard skeletonCard" />
            ))}
          </div>
        ) : (
          <div className="newsGrid">
            {news.slice(0, 12).map((item) => (
              <article key={item.id} className="newsCard">
                <a href={item.link} target="_blank" rel="noreferrer" className="newsCardLink">
                  <div className="newsThumb" style={{ backgroundImage: item.image ? `url(${item.image})` : undefined }}>
                    {!item.image && <div className="newsThumbFallback">{item.source.slice(0, 2).toUpperCase()}</div>}
                  </div>
                  <div className="newsContent">
                    <div className="cardMeta">
                      <span>{item.source}</span>
                      <span>{formatTime(item.publishedAt)}</span>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.excerpt || 'Haber özetini açmak için kaynağa git.'}</p>
                  </div>
                </a>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="sectionBlock compact">
        <div className="sectionHead">
          <div>
            <p className="eyebrow">Kaynaklar</p>
            <h2>Tek bakışta feed dağılımı</h2>
          </div>
        </div>
        <div className="sourcePills">
          {Object.entries(sourceCounts).map(([source, count]) => (
            <div key={source} className="sourcePill">
              <strong>{source}</strong>
              <span>{count} haber</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
