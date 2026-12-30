'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { startAnalytics, track } from '@/lib/analytics';
import { rememberSource } from '@/lib/source';

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export function Analytics() {
  const pathname = usePathname();
  const isPrivate = pathname.startsWith('/p/');

  useEffect(() => {
    if (isPrivate) return;
    rememberSource();
    startAnalytics();
    if (pathname === '/report') track('report_view');

    const onClick = (event: MouseEvent) => {
      const button = (event.target as Element).closest<HTMLElement>('[data-wa-place]');
      if (button) track('whatsapp_click', { place: button.dataset.waPlace });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [pathname, isPrivate]);

  if (!GA_ID || isPrivate) return null;
  return <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} />;
}
