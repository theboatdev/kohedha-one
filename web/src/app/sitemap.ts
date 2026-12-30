import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', '/plans', '/report', '/proposal', '/privacy'].map((path) => ({
    url: new URL(path, SITE_URL).href,
  }));
}
