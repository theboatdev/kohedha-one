import type { Metadata } from 'next';

export function pageMetadata(page: {
  path: string;
  title: string;
  description: string;
  image: string;
}): Metadata {
  const images = [{ url: `/og/${page.image}.png`, width: 1200, height: 630 }];
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: page.path },
    openGraph: {
      title: page.title,
      description: page.description,
      url: page.path,
      siteName: 'Kohedha One',
      type: 'website',
      images,
    },
    twitter: { card: 'summary_large_image', images },
  };
}
