'use client';

import { useEffect, useRef } from 'react';

/**
 * Registers one view for a product page.
 *
 * Runs client-side so bots/prefetches don't inflate the number, and guards
 * against React's double-invoked effects in development. The API route also
 * de-duplicates repeat hits from the same visitor within a short window.
 */
export default function ViewTracker({ productId }: { productId: string }) {
  const sent = useRef<string | null>(null);

  useEffect(() => {
    if (sent.current === productId) return;
    sent.current = productId;

    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/products/${productId}/view`, {
        method: 'POST',
        signal: controller.signal,
        keepalive: true,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ referrer: document.referrer || null }),
      }).catch(() => {
        /* analytics must never surface an error to the visitor */
      });
    }, 1200); // only count a genuine read, not an instant bounce

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [productId]);

  return null;
}
