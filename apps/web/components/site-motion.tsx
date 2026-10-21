'use client';

import { useEffect } from 'react';

export function SiteMotion() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const animations: Animation[] = [];
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const isFragment = entry.target.matches('[data-ui]');
        animations.push(entry.target.animate(
          isFragment ? [{ opacity: 0.6, transform: 'scale(.985)' }, { opacity: 1, transform: 'scale(1)' }]
            : [{ opacity: 0.3, transform: 'translateY(16px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: isFragment ? 650 : 450, easing: 'cubic-bezier(.16,1,.3,1)' }
        ));
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.2 });
    document.querySelectorAll('.site-flow h2, .site-flow h3, .flow-fragment, .site-catalog h2, .site-problem-list, .site-faq h2, .site-close h2, .site-close p').forEach((element) => observer.observe(element));
    return () => { observer.disconnect(); animations.forEach((animation) => animation.cancel()); };
  }, []);
  return null;
}
