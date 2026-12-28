import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';
import PortableText from '@/components/cms/PortableText';
import { imageSrc } from '@/lib/images';
import { formatPostDate, getPostBySlug, getPublishedPosts } from '@/lib/sanity';
import { ogImg, pageMetadata } from '@/lib/seo';

const PLACEHOLDER_SLUG = 'coming-soon';

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const posts = await getPublishedPosts();
  if (posts.length === 0) {
    // Next.js static export requires at least one param for dynamic routes.
    return [{ slug: PLACEHOLDER_SLUG }];
  }
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = slug === PLACEHOLDER_SLUG ? null : await getPostBySlug(slug);

  if (!post) {
    return {
      title: 'Field Updates Coming Soon',
      robots: { index: false, follow: false },
    };
  }

  return pageMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/updates/${post.slug}/`,
    image: post.mainImageUrl ? ogImg(imageSrc(post.mainImageUrl, 1200)) : undefined,
  });
}

export default async function UpdateDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = slug === PLACEHOLDER_SLUG ? null : await getPostBySlug(slug);

  if (!post) {
    return (
      <main className="bv-wrap py-20 md:py-28">
        <div className="bv-border bg-white p-10 max-w-xl space-y-5">
          <h1 className="font-display font-extrabold text-headline-md text-[#120d0b]">
            Update not available yet
          </h1>
          <p className="text-on-surface-variant leading-relaxed">
            New updates from our Chepilat training hub will appear here as soon as they are
            published.
          </p>
          <Link href="/updates/" className="bv-btn bv-btn-black">
            Back to updates <span className="arr" aria-hidden>→</span>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main>
      <article className="bv-wrap py-14 md:py-24">
        <Link
          href="/updates/"
          className="inline-flex items-center gap-2 font-display font-bold text-xs uppercase tracking-wider text-[#9a1e14] mb-8 hover:gap-3 transition-all"
        >
          <span aria-hidden>←</span> All field updates
        </Link>

        <header className="max-w-3xl">
          <time className="font-display text-xs font-bold tracking-[0.08em] uppercase text-on-surface-variant">
            {formatPostDate(post.publishedAt)} ·{' '}
            <span className="text-[#9a1e14]">{post.category}</span>
          </time>
          <h1 className="font-display font-extrabold text-[clamp(2.2rem,5.2vw,3.8rem)] leading-[0.98] tracking-[-0.03em] text-[#120d0b] mt-3">
            {post.title}
          </h1>
          <p className="text-on-surface-variant text-body-lg mt-5 leading-relaxed">
            {post.excerpt}
          </p>
          {post.tags && post.tags.length > 0 && (
            <div className="flex gap-2 flex-wrap mt-6">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="font-display text-[0.72rem] font-bold tracking-[0.04em] uppercase border-[1.5px] border-black px-3 py-1.5 text-[#120d0b]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </header>

        {post.mainImageUrl && (
          <div className="relative aspect-video max-w-4xl bv-border-3 bv-shadow-red overflow-hidden my-10">
            <Image
              src={imageSrc(post.mainImageUrl, 1400)}
              alt={post.mainImageAlt || post.title}
              fill
              priority
              sizes="(max-width:1024px) 100vw, 900px"
              className="object-cover"
            />
          </div>
        )}

        <div className="mt-10">
          <PortableText blocks={post.body} />
        </div>
      </article>
    </main>
  );
}
