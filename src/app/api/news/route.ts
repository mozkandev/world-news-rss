import { NextResponse } from 'next/server';
import { getNews } from '@/lib/news';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const news = await getNews();
    return NextResponse.json(
      {
        items: news,
        generatedAt: new Date().toISOString()
      },
      {
        headers: {
          'Cache-Control': 'no-store, max-age=0'
        }
      }
    );
  } catch {
    return NextResponse.json(
      {
        items: [],
        generatedAt: new Date().toISOString()
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store, max-age=0'
        }
      }
    );
  }
}
