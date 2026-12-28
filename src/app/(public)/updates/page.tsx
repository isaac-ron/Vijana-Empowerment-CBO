import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { imageSrc } from '@/lib/images';
import { formatPostDate, getPublishedPosts } from '@/lib/sanity';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'From the Field — Updates & Stories',
  description:
    'Cohort news, field notes, program announcements, and partnership updates from Vijana Empowerment Initiative in Chepilat, Bomet County.',
  path: '/updates/',
});

export default async function UpdatesPage() {
  const posts = await getPublishedPosts();

  return (
    <main>
      <section className="border-b-2 border-black">
        <div className="bv-wrap py-16 md:py-24">
          <span className="bv-kicker">Blog &amp; updates</span>
          <h1 className="font-display font-extrabold text-[clamp(2.6rem,6vw,4.8rem)] leading-[0.92] tracking-[-0.04em] mt-4 text-[#120d0b] max-w-[16ch]">
            From the field.
          </h1>
          <p className="text-on-surface-variant text-body-lg mt-6 max-w-[54ch] leading-relaxed">
            Updates from our workshops in Chepilat, cohort milestones, and stories from the young
            people building trades across Bomet County.
          </p>
        </div>
      </section>

      <section className="bv-wrap py-16 md:py-24">
        {posts.length === 0 ? (
          <div className="bv-border bg-white p-10 md:p-14 max-w-2xl space-y-5">
            <h2 className="font-display font-extrabold text-headline-md text-[#120d0b]">
              Field updates coming soon.
            </h2>
            <p className="text-on-surface-variant text-body-lg leading-relaxed">
              Our team is preparing stories from the latest cohorts in Chepilat. In the meantime,
              explore our four vocational tracks or read about our impact.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/programs" className="bv-btn bv-btn-black">
                Explore programs <span className="arr" aria-hidden>→</span>
              </Link>
              <Link href="/impact" className="bv-btn bv-btn-out">
                See our impact
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
            {posts.map((post) => (
              <article key={post.slug} className="bv-reveal flex flex-col">
                {post.mainImageUrl && (
                  <Link
                    href={`/updates/${post.slug}/`}
                    className="relative aspect-[16/10] bv-border-3 overflow-hidden mb-5 block"
                    style={{ boxShadow: '8px 8px 0 0 #9a1e14' }}
                  >
                    <Image
                      src={imageSrc(post.mainImageUrl, 800)}
                      alt={post.mainImageAlt || post.title}
                      fill
                      sizes="(max-width:768px) 100vw, 400px"
                      className="object-cover"
                    />
                  </Link>
                )}
                <time className="font-display text-[0.74rem] font-bold tracking-[0.06em] uppercase text-on-surface-variant">
                  {formatPostDate(post.publishedAt)} ·{' '}
                  <span className="text-[#9a1e14]">{post.category}</span>
                </time>
                <h2 className="font-display font-extrabold text-headline-sm text-[#120d0b] mt-2 leading-snug">
                  <Link
                    href={`/updates/${post.slug}/`}
                    className="hover:text-[#9a1e14] transition-colors"
                  >
                    {post.title}
                  </Link>
                </h2>
                <p className="text-on-surface-variant mt-2.5 leading-relaxed flex-1">
                  {post.excerpt}
                </p>
                <Link
                  href={`/updates/${post.slug}/`}
                  className="inline-flex items-center gap-1.5 mt-4 font-display font-bold text-xs uppercase tracking-wider text-[#9a1e14] hover:gap-2.5 transition-all"
                >
                  Read update <span aria-hidden>→</span>
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
