import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  // On récupère tous les codes avec un simple COUNT (sans charger tous les IDs d'articles)
  const codes = await prisma.code.findMany({
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      icon: true,
      _count: {
        select: { articles: true },
      },
    },
  });

  const categories = codes.map((code) => ({
    id: code.id,
    name: code.name,
    icon: code.icon,
    description: code.description,
    count: code._count.articles,
    href: `/${code.slug}`,
  }));

  return NextResponse.json(categories, {
    headers: {
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}