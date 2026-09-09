'use client';

import { useEffect, useRef, useState } from 'react';

import { cn } from '@/lib/utils';

type Props = {
  children: React.ReactNode;
  /** Direction the element travels in from. */
  from?: 'up' | 'down' | 'left' | 'right' | 'scale';
  /** Stagger delay in milliseconds. */
  delay?: number;
  /** Reveal once (default) or every time it re-enters the viewport. */
  once?: boolean;
  className?: string;
  as?: 'div' | 'section' | 'li' | 'article' | 'span';
};

const FROM = {
  up: 'translate-y-10',
  down: '-translate-y-10',
  left: '-translate-x-10',
  right: 'translate-x-10',
  scale: 'scale-95',
};

/**
 * Reveals its children when they scroll into view.
 *
 * Content is visible by default and only hidden once the observer is wired up,
 * so it still renders for crawlers and for anyone with JavaScript disabled.
 * Honours `prefers-reduced-motion` via the `motion-safe:` variants.
 */
export default function Reveal({
  children,
  from = 'up',
  delay = 0,
  once = true,
  className,
  as: Tag = 'div',
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    // Anyone who prefers reduced motion just gets the content, immediately.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }

    setArmed(true);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setVisible(false);
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [once]);

  return (
    <Tag
      ref={ref as never}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={cn(
        armed && 'motion-safe:transition-all motion-safe:duration-700 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]',
        armed && !visible && cn('opacity-0', FROM[from]),
        (visible || !armed) && 'translate-x-0 translate-y-0 scale-100 opacity-100',
        className,
      )}
    >
      {children}
    </Tag>
  );
}
