"use client";

import { useEffect, useMemo, useState } from 'react';
import type { NewsItem } from '@/lib/news';

function formatTime(iso: string) {
  return new Intl.DateTimeFormat('tr-TR', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(iso));
}

export default function NewsCarousel({ items }: { items: NewsItem[] }) {
  const slides = useMemo(() => items.slice(0, Math.min(items.length, 8)), [items]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  if (!slides.length) {
    return (
      <div className="heroCard emptyState">
        <p className="eyebrow">Canlı haber akışı</p>
        <h2>Şu an haber alınamıyor.</h2>
        <p>RSS kaynakları geçici olarak yanıt vermedi. Birazdan tekrar dene.</p>
      </div>
    );
  }

  const current = slides[index];

  return (
    <section className="heroCard carouselShell" aria-label="Öne çıkan haberler">
      <div className="carouselHeader">
        <div>
          <p className="eyebrow">Global pulse</p>
          <h2>Öne çıkan dünya haberleri</h2>
        </div>
        <div className="carouselActions">
          <button type="button" className="iconButton" onClick={() => setIndex((i) => (i - 1 + slides.length) % slides.length)} aria-label="Önceki haber">
            ←
          </button>
          <button type="button" className="iconButton" onClick={() => setIndex((i) => (i + 1) % slides.length)} aria-label="Sonraki haber">
            →
          </button>
        </div>
      </div>

      <div className="carouselViewport">
        {slides.map((item, slideIndex) => (
          <article
            key={item.id}
            className={`carouselSlide ${slideIndex === index ? 'active' : ''}`}
            style={{ transform: `translateX(${(slideIndex - index) * 100}%)` }}
          >
            <a href={item.link} target="_blank" rel="noreferrer" className="slideLink">
              <div className="slideMedia" style={{ backgroundImage: item.image ? `linear-gradient(180deg, rgba(8, 10, 16, 0.05), rgba(8, 10, 16, 0.55)), url(${item.image})` : undefined }}>
                {!item.image && <div className="slideFallback" />}
                <div className="slideMeta">
                  <span>{item.source}</span>
                  <span>{formatTime(item.publishedAt)}</span>
                </div>
              </div>
              <div className="slideBody">
                <h3>{item.title}</h3>
                <p>{item.excerpt || 'Detaylı haberi açmak için kaynağa git.'}</p>
              </div>
            </a>
          </article>
        ))}
      </div>

      <div className="carouselFooter">
        <div className="dots" aria-hidden="true">
          {slides.map((_, i) => (
            <button key={i} type="button" className={`dot ${i === index ? 'active' : ''}`} onClick={() => setIndex(i)} aria-label={`Habere geç ${i + 1}`} />
          ))}
        </div>
        <div className="currentSource">
          <span>Şu an:</span>
          <strong>{current.source}</strong>
        </div>
      </div>
    </section>
  );
}
