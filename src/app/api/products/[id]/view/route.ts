import { NextResponse } from 'next/server';

import { hasDatabase, prisma } from '@/lib/db';

/** Repeat hits from the same visitor within this window count once. */
const DEDUPE_WINDOW_MS = 60_000;

function clientIp(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip') ?? null;
}

/**
 * POST /api/products/:id/view — records one product view.
 *
 * Increments `Product.views` (the counter shown in analytics) and appends a
 * `ProductView` row so views can also be broken down over time.
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  if (!hasDatabase) {
    return NextResponse.json({ ok: false, reason: 'no-database' }, { status: 200 });
  }

  try {
    const product = await prisma.product.findUnique({ where: { id }, select: { id: true } });
    if (!product) {
      return NextResponse.json({ ok: false, reason: 'not-found' }, { status: 404 });
    }

    const ip = clientIp(request);
    const userAgent = request.headers.get('user-agent')?.slice(0, 255) ?? null;

    let referrer: string | null = null;
    try {
      const body = (await request.json()) as { referrer?: string | null };
      referrer = body?.referrer?.slice(0, 255) ?? null;
    } catch {
      // body is optional
    }

    // Skip refresh spam / double-fires from the same visitor.
    if (ip) {
      const recent = await prisma.productView.findFirst({
        where: {
          productId: id,
          ip,
          createdAt: { gte: new Date(Date.now() - DEDUPE_WINDOW_MS) },
        },
        select: { id: true },
      });
      if (recent) {
        return NextResponse.json({ ok: true, counted: false, reason: 'deduped' });
      }
    }

    const [, updated] = await prisma.$transaction([
      prisma.productView.create({ data: { productId: id, ip, userAgent, referrer } }),
      prisma.product.update({
        where: { id },
        data: { views: { increment: 1 } },
        select: { views: true },
      }),
    ]);

    return NextResponse.json({ ok: true, counted: true, views: updated.views });
  } catch (error) {
    console.error('[views] failed to record view:', error);
    return NextResponse.json({ ok: false, reason: 'error' }, { status: 500 });
  }
}
