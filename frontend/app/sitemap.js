import { SITE_URL } from '../lib/site';
import { getPosts } from '../lib/blog';

export const dynamic = 'force-dynamic';

const PAGES = [
  ['', 'weekly', 1],
  ['/services', 'monthly', 0.9],
  ['/pricing', 'monthly', 0.9],
  ['/book', 'monthly', 0.7],
  ['/portfolio', 'monthly', 0.8],
  ['/contact', 'monthly', 0.8],
  ['/about', 'monthly', 0.7],
  ['/blog', 'weekly', 0.7],
  ['/terms-and-conditions', 'yearly', 0.3],
  ['/privacy-policy', 'yearly', 0.3],
  ['/refund-policy', 'yearly', 0.3],
  ['/shipping-policy', 'yearly', 0.3],
];

export default async function sitemap() {
  const now = new Date();
  const posts = await getPosts();
  return [
    ...PAGES.map(([path, changeFrequency, priority]) => ({ url: SITE_URL + path, lastModified: now, changeFrequency, priority })),
    ...posts.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: new Date(p.updatedAt || p.createdAt), changeFrequency: 'monthly', priority: 0.6 })),
  ];
}
