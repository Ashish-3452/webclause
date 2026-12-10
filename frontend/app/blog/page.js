import Link from 'next/link';
import Icon from '../../components/home/Icon';
import { Reveal, Stagger, StaggerItem } from '../../components/home/Motion';
import { SiteShell, PageHero, CtaBanner } from '../../components/site/Blocks';
import { altSection, container } from '../../components/site/ui';
import { getPosts, excerptOf, readingTime, formatDate, safeImage } from '../../lib/blog';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Blog: Website, SEO & Online Growth Tips',
  description: 'Practical articles on websites, SEO, e-commerce and growing your business online, from the WebClause team.',
  alternates: { canonical: '/blog' },
  openGraph: { title: 'WebClause Blog', description: 'Practical articles on websites, SEO and growing your business online.', url: '/blog', type: 'website' },
};

function Cover({ post, className = '' }) {
  const src = safeImage(post.coverImage);
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" loading="lazy" className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04] ${className}`} />;
  }
  return (
    <div className="absolute inset-0 bg-gradient-to-br from-[#1d7bff] via-[#4b4ff0] to-[#7b2ff7]">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.08)_1px,transparent_1px)] bg-[size:32px_32px]" />
      <span className="absolute bottom-5 left-6 right-6 text-lg font-bold leading-snug text-white/95 line-clamp-2">{post.title}</span>
    </div>
  );
}

const Meta = ({ post }) => (
  <p className="flex flex-wrap items-center gap-x-2 text-sm text-gray-500">
    {post.tags?.[0] && <span className="font-medium text-[#4b4ff0] dark:text-[#8b8cff]">{post.tags[0]}</span>}
    {post.tags?.[0] && <span aria-hidden="true">·</span>}
    <time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>
    <span aria-hidden="true">·</span>
    <span>{readingTime(post)} min read</span>
  </p>
);

export default async function BlogPage() {
  const posts = await getPosts();
  const [featured, ...rest] = posts;

  return (
    <SiteShell>
      <PageHero label="Blog" title="Ideas to help your business" highlight="grow online" text="Practical advice on websites, SEO, online selling and digital growth, written for business owners." />

      <section className="pb-20 sm:pb-28">
        <div className={container}>
          {!featured ? (
            <Reveal className="mx-auto max-w-xl rounded-3xl border border-dashed border-gray-200 dark:border-white/10 p-12 text-center">
              <p className="text-lg font-semibold text-gray-900 dark:text-white">New articles are on the way</p>
              <p className="mt-2">Meanwhile, have a question about your website? Ask us directly.</p>
              <Link href="/contact" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#4b4ff0] dark:text-[#8b8cff]">
                Contact us <Icon name="arrow" className="w-4 h-4" strokeWidth={2} />
              </Link>
            </Reveal>
          ) : (
            <Reveal>
              <Link href={`/blog/${featured.slug}`} className="group grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] overflow-hidden rounded-3xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.03] transition-shadow hover:shadow-2xl hover:shadow-indigo-500/10">
                <div className="relative aspect-[16/9] lg:aspect-auto lg:min-h-[360px] overflow-hidden bg-gray-100 dark:bg-white/5">
                  <Cover post={featured} />
                </div>
                <div className="flex flex-col justify-center p-7 sm:p-10">
                  <span className="w-fit rounded-full bg-gray-900 dark:bg-white px-3 py-1 text-xs font-semibold text-white dark:text-gray-900">Latest</span>
                  <h2 className="mt-5 text-2xl sm:text-3xl font-bold leading-tight tracking-tight text-gray-900 dark:text-white group-hover:text-[#4b4ff0] dark:group-hover:text-[#a5a6ff] transition-colors">{featured.title}</h2>
                  <p className="mt-4 text-[15px] leading-relaxed">{excerptOf(featured, 220)}</p>
                  <div className="mt-6"><Meta post={featured} /></div>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#4b4ff0] dark:text-[#8b8cff]">
                    Read article <Icon name="arrow" className="w-4 h-4 transition-transform group-hover:translate-x-1" strokeWidth={2} />
                  </span>
                </div>
              </Link>
            </Reveal>
          )}
        </div>
      </section>

      {rest.length > 0 && (
        <section className={`py-20 sm:py-24 ${altSection}`}>
          <div className={container}>
            <Stagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rest.map((p) => (
                <StaggerItem key={p._id || p.slug} className="h-full">
                  <Link href={`/blog/${p.slug}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.03] transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-500/10">
                    <div className="relative aspect-[16/9] overflow-hidden bg-gray-100 dark:bg-white/5"><Cover post={p} /></div>
                    <div className="flex flex-1 flex-col p-6">
                      <Meta post={p} />
                      <h2 className="mt-3 text-lg font-semibold leading-snug text-gray-900 dark:text-white group-hover:text-[#4b4ff0] dark:group-hover:text-[#a5a6ff] transition-colors line-clamp-2">{p.title}</h2>
                      <p className="mt-2 flex-1 text-[15px] leading-relaxed line-clamp-3">{excerptOf(p)}</p>
                    </div>
                  </Link>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      )}

      <CtaBanner />
    </SiteShell>
  );
}
