import type { MetadataRoute } from 'next';
import { getPublishedPosts } from '@/lib/sanity';
import { SITE } from '@/lib/seo';

// Required for `output: export` — emit a static sitemap.xml at build time.
export const dynamic = 'force-static';

// Public routes only — trailing slashes match `trailingSlash: true` in next.config.ts.
const ROUTES: { path: string; priority: number }[] = [
  { path: '/', priority: 1 },
  { path: '/programs/', priority: 0.9 },
  { path: '/programs/fashion-and-design/', priority: 0.8 },
  { path: '/programs/beauty-therapy/', priority: 0.8 },
  { path: '/programs/driving-mechanics/', priority: 0.8 },
  { path: '/programs/computer-training/', priority: 0.8 },
  { path: '/about/', priority: 0.7 },
  { path: '/impact/', priority: 0.7 },
  { path: '/get-involved/', priority: 0.9 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();
  const baseEntries: MetadataRoute.Sitemap = ROUTES.map(({ path, priority }) => ({
    url: `${SITE.url}${path}`,
    lastModified,
    changeFrequency: 'monthly',
    priority,
  }));

  const posts = await getPublishedPosts();
  if (posts.length === 0) return baseEntries;

  const postEntries: MetadataRoute.Sitemap = [
    {
      url: `${SITE.url}/updates/`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    ...posts.map((post) => ({
      url: `${SITE.url}/updates/${post.slug}/`,
      lastModified: new Date(post.publishedAt || lastModified),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ];

  return [...baseEntries, ...postEntries];
}
