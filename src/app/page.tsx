import NewsCarousel from '@/components/NewsCarousel';
import { getNews, groupBySource } from '@/lib/news';

export const dynamic = 'force-dynamic';

function formatTime(iso: string) {
  return new Intl.DateTimeFormat('tr-TR', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(iso));
}

export default async function Home() {
  const news = await getNews();
  const featured = news.slice(0, 24);
  const grouped = groupBySource(news.slice(0, 30));

  return (
    <main className="pageShell">
      <header className="topbar">
        <div>
          <p className="eyebrow">RSS World News</p>
          <h1>Dünya haberleri, sade ve hızlı</h1>
        </div>
        <div className="topbarPill">{news.length} haber</div>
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
      </section>

      <section className="sectionBlock compact">
        <div className="sectionHead">
          <div>
            <p className="eyebrow">Kaynaklar</p>
            <h2>Tek bakışta feed dağılımı</h2>
          </div>
        </div>
        <div className="sourcePills">
          {Object.entries(grouped).map(([source, items]) => (
            <div key={source} className="sourcePill">
              <strong>{source}</strong>
              <span>{items.length} haber</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
