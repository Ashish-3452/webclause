import Link from 'next/link';
import { notFound } from 'next/navigation';
import Icon from '../../../components/home/Icon';
import { Reveal } from '../../../components/home/Motion';
import { SiteShell, CtaBanner } from '../../../components/site/Blocks';
import { LogoMark } from '../../../components/brand/Logo';
import { getPost, getPosts, excerptOf, readingTime, formatDate, renderContent, safeImage } from '../../../lib/blog';
import { SITE_URL } from '../../../lib/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: 'Article not found', robots: { index: false } };
  const description = excerptOf(post, 160);
  const image = safeImage(post.coverImage);
  return {
    title: post.title,
    description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: 'article',
      title: post.title,
      description,
      url: `/blog/${post.slug}`,
      publishedTime: post.createdAt,
      modifiedTime: post.updatedAt || post.createdAt,
      ...(image ? { images: [{ url: image }] } : {}),
    },
    twitter: { card: image ? 'summary_large_image' : 'summary', title: post.title, description },
  };
}

export default async function BlogPost({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const more = (await getPosts()).filter((p) => p.slug !== post.slug).slice(0, 3);
  const cover = safeImage(post.coverImage);
  const url = `${SITE_URL}/blog/${post.slug}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: excerptOf(post, 160),
    datePublished: post.createdAt,
    dateModified: post.updatedAt || post.createdAt,
    author: { '@type': 'Organization', name: post.author || 'WebClause Team' },
    publisher: { '@type': 'Organization', name: 'WebClause', logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.png` } },
    mainEntityOfPage: url,
    ...(cover ? { image: cover.startsWith('/') ? SITE_URL + cover : cover } : {}),
  };

  return (
    <SiteShell>
      <article>
        <header className="relative pt-12 sm:pt-16 pb-10">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-indigo-50/80 to-transparent dark:from-indigo-500/[0.06]" />
          <div className="relative max-w-3xl mx-auto px-4 sm:px-6">
            <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors">
              <Icon name="arrow" className="w-4 h-4 rotate-180" strokeWidth={2} /> All articles
            </Link>
            {post.tags?.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-2">
                {post.tags.slice(0, 4).map((t) => <span key={t} className="rounded-full bg-indigo-50 dark:bg-indigo-400/10 px-3 py-1 text-xs font-medium text-indigo-700 dark:text-indigo-200">{t}</span>)}
              </div>
            )}
            <h1 className="mt-5 text-3xl sm:text-5xl font-extrabold leading-[1.12] tracking-[-0.025em] text-gray-900 dark:text-white">{post.title}</h1>
            {post.excerpt && <p className="mt-5 text-lg sm:text-xl leading-relaxed text-gray-600 dark:text-gray-400">{post.excerpt}</p>}
            <div className="mt-8 flex items-center gap-3 text-sm">
              <LogoMark className="w-10 h-10" />
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">{post.author || 'WebClause Team'}</p>
                <p className="text-gray-500"><time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time> · {readingTime(post)} min read</p>
              </div>
            </div>
          </div>
        </header>

        {cover && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cover} alt={post.title} className="w-full max-h-[520px] rounded-3xl object-cover border border-gray-200 dark:border-white/10" />
          </div>
        )}

        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="article-prose" dangerouslySetInnerHTML={{ __html: renderContent(post.content) }} />

          <aside className="mt-14 rounded-3xl border border-indigo-100 dark:border-indigo-400/20 bg-gradient-to-br from-indigo-50 to-white dark:from-indigo-500/10 dark:to-transparent p-7 sm:p-8">
            <p className="text-lg font-semibold text-gray-900 dark:text-white">Want help with your website?</p>
            <p className="mt-2 text-[15px] text-gray-600 dark:text-gray-400">Get a free consultation and a fixed written quote from the WebClause team.</p>
            <Link href="/contact" className="mt-5 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-[#1d7bff] via-[#4b4ff0] to-[#7b2ff7] shadow-lg shadow-indigo-500/25">
              Talk to us <Icon name="arrow" className="w-4 h-4" strokeWidth={2.2} />
            </Link>
          </aside>
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      </article>

      {more.length > 0 && (
        <section className="py-16 sm:py-20 border-t border-gray-100 dark:border-white/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal><h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">Keep reading</h2></Reveal>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              {more.map((p) => (
                <Link key={p.slug} href={`/blog/${p.slug}`} className="group rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.03] p-6 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-500/10">
                  <p className="text-sm text-gray-500"><time dateTime={p.createdAt}>{formatDate(p.createdAt)}</time> · {readingTime(p)} min read</p>
                  <h3 className="mt-2 font-semibold leading-snug text-gray-900 dark:text-white group-hover:text-[#4b4ff0] dark:group-hover:text-[#a5a6ff] line-clamp-2">{p.title}</h3>
                  <p className="mt-2 text-[15px] line-clamp-2">{excerptOf(p, 110)}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <CtaBanner />
    </SiteShell>
  );
}
