import type { DirectTransferDetails } from './donations';

const PROJECT_ID = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim() ?? '';
const DATASET = process.env.NEXT_PUBLIC_SANITY_DATASET?.trim() || 'production';
const API_VERSION = '2025-01-01';

export function isSanityConfigured(): boolean {
  return Boolean(PROJECT_ID && PROJECT_ID !== 'replace_with_project_id');
}

export type PortableTextSpan = {
  _type: 'span';
  _key?: string;
  text?: string;
  marks?: string[];
};

export type PortableTextMarkDef = {
  _key: string;
  _type: string;
  href?: string;
};

export type PortableTextBlock =
  | {
      _type: 'block';
      _key?: string;
      style?: 'normal' | 'h2' | 'h3' | 'blockquote' | string;
      listItem?: 'bullet' | 'number';
      level?: number;
      children?: PortableTextSpan[];
      markDefs?: PortableTextMarkDef[];
    }
  | {
      _type: 'image';
      _key?: string;
      url?: string;
      alt?: string;
      caption?: string;
    };

export type SanityPost = {
  slug: string;
  title: string;
  publishedAt: string;
  category: string;
  featured?: boolean;
  excerpt: string;
  mainImageUrl?: string;
  mainImageAlt?: string;
  tags?: string[];
  body?: PortableTextBlock[];
};

export type SanityGraduateStory = {
  name: string;
  title: string;
  tag: string;
  quote: string;
  photoUrl: string;
  photoAlt: string;
};

export type SanityTeamMember = {
  name: string;
  role: string;
  group: 'leadership' | 'training' | 'office';
  photoUrl: string;
  photoAlt?: string;
  imagePosition?: string;
};

export type SanityProgram = {
  slug: string;
  title: string;
  tag: string;
  enrollmentOpen?: boolean;
  lede?: string;
  heroImageUrl?: string;
  heroImageAlt?: string;
  galleryImageUrl?: string;
  galleryImageAlt?: string;
  modulesIntro?: string;
  modules?: { icon: string; title: string; body: string }[];
  stats?: { val: string; label: string }[];
  interestOptions?: string[];
};

export type SanitySiteSettings = {
  hubLocation?: string;
  phone?: string;
  emails?: string[];
  directTransfer?: (DirectTransferDetails & { enabled?: boolean }) | null;
};

async function sanityFetch<T>(
  query: string,
  params?: Record<string, string>,
): Promise<T | null> {
  if (!isSanityConfigured()) return null;

  const url = new URL(
    `https://${PROJECT_ID}.apicdn.sanity.io/v${API_VERSION}/data/query/${encodeURIComponent(DATASET)}`,
  );
  url.searchParams.set('query', query);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      url.searchParams.set(`$${k}`, JSON.stringify(v));
    }
  }

  try {
    const res = await fetch(url.toString(), {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      console.warn(`Sanity query failed (${res.status}):`, await res.text());
      return null;
    }
    const data = (await res.json()) as { result?: T };
    return data.result ?? null;
  } catch (err) {
    console.warn('Sanity fetch skipped (fallback to local content):', err);
    return null;
  }
}

export async function getPublishedPosts(): Promise<SanityPost[]> {
  const query = `
    *[_type == "post" && defined(slug.current)] | order(publishedAt desc) {
      "slug": slug.current,
      title,
      publishedAt,
      category,
      featured,
      excerpt,
      "mainImageUrl": mainImage.asset->url,
      "mainImageAlt": mainImage.alt,
      tags
    }
  `;
  const result = await sanityFetch<SanityPost[]>(query);
  return Array.isArray(result) ? result : [];
}

export async function getPostBySlug(slug: string): Promise<SanityPost | null> {
  const query = `
    *[_type == "post" && slug.current == $slug][0] {
      "slug": slug.current,
      title,
      publishedAt,
      category,
      featured,
      excerpt,
      "mainImageUrl": mainImage.asset->url,
      "mainImageAlt": mainImage.alt,
      tags,
      body[]{
        ...,
        _type == "image" => {
          _type,
          _key,
          "url": asset->url,
          alt,
          caption
        }
      }
    }
  `;
  return sanityFetch<SanityPost>(query, { slug });
}

export async function getGraduateStories(): Promise<SanityGraduateStory[]> {
  const query = `
    *[_type == "graduateStory" && defined(photo.asset->url)] | order(order asc, _createdAt asc) {
      name,
      title,
      tag,
      quote,
      "photoUrl": photo.asset->url,
      "photoAlt": coalesce(photo.alt, title)
    }
  `;
  const result = await sanityFetch<SanityGraduateStory[]>(query);
  return Array.isArray(result) ? result : [];
}

export async function getTeamMembers(): Promise<SanityTeamMember[]> {
  const query = `
    *[_type == "teamMember" && defined(photo.asset->url)] | order(order asc, _createdAt asc) {
      name,
      role,
      group,
      "photoUrl": photo.asset->url,
      "photoAlt": photo.alt,
      imagePosition
    }
  `;
  const result = await sanityFetch<SanityTeamMember[]>(query);
  return Array.isArray(result) ? result : [];
}

export async function getProgramBySlug(slug: string): Promise<SanityProgram | null> {
  const query = `
    *[_type == "program" && slug == $slug][0] {
      slug,
      title,
      tag,
      enrollmentOpen,
      lede,
      "heroImageUrl": heroImage.asset->url,
      "heroImageAlt": heroImage.alt,
      "galleryImageUrl": galleryImage.asset->url,
      "galleryImageAlt": galleryImage.alt,
      modulesIntro,
      modules,
      stats,
      interestOptions
    }
  `;
  return sanityFetch<SanityProgram>(query, { slug });
}

export async function getSiteSettings(): Promise<SanitySiteSettings | null> {
  const query = `
    *[_type == "siteSettings"][0] {
      hubLocation,
      phone,
      emails,
      directTransfer
    }
  `;
  return sanityFetch<SanitySiteSettings>(query);
}

export function formatPostDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('en-GB', {
    month: 'long',
    year: 'numeric',
  }).format(d);
}
